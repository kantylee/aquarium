// 魚缸微型生態系統 AI：
// - 名額與進出場輪換（畫面永遠維持 4~6 隻錯開水層、不擁擠）
// - 覓食搶食、飽腹圓肚與消化機制
// - 群體避讓（平時互相禮讓，搶食時允許熱鬧圍上去）
// - 個性習性（小丑魚守海葵、海龜浮水面換氣、河豚敲缸膨脹、螃蟹沙底撿漏、追逐逗魚光點）

import { TANK_CONFIG } from '../shared/config.js';
import { SPECIES, drawCreature } from './fish-species.js';

export class Ecosystem {
  constructor(scenery, foodSystem, callbacks = {}) {
    this.scenery = scenery;
    this.food = foodSystem;
    this.onFishAte = callbacks.onFishAte || (() => {});
    this.onSpook = callbacks.onSpook || (() => {});
    this.creatures = [];
    this.totalEaten = 0;
    this.spawnTimer = 1.5;
    this.autoRotate = true;
    this.maxCreatures = 14;
    this.enabledSpecies = new Set(SPECIES.map((s) => s.id));

    // 啟動時先放一組視覺豐富、互不重疊的首發陣容
    const starterIds = ['angelfish', 'clownfish', 'puffer', 'goldfish', 'jellyfish', 'crab'];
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
      // 鎖定自訂陣容時，取消原本準備離場的魚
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
    // 找一隻尚未離場的該魚種，優雅游出螢幕
    const target = this.creatures.find((c) => c.spec.id === id && !c.leaving);
    if (!target) return false;
    target.leaving = true;
    target.manualLeave = true;
    target.leaveDir = target.x > this.scenery.w * 0.5 ? 1 : -1;
    return true;
  }

  applyPreset(speciesIds, { lockCustom = true } = {}) {
    // 先把目前所有魚優雅請出，再讓新陣容陸續游進來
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

  _spawnById(id, insideTank = false) {
    const spec = SPECIES.find((s) => s.id === id);
    if (!spec) return null;

    const w = this.scenery.w;
    const waterTop = TANK_CONFIG.waterSurfaceY + 26;
    const waterBot = this.scenery.h - 74;
    const span = Math.max(120, waterBot - waterTop);

    const fromLeft = Math.random() < 0.5;
    let x = insideTank
      ? 70 + Math.random() * Math.max(120, w - 140)
      : (fromLeft ? -spec.radius - 28 : w + spec.radius + 28);
    let y = waterTop + (spec.layer[0] + Math.random() * (spec.layer[1] - spec.layer[0])) * span;

    if (spec.habit === 'crab') {
      y = this.scenery.getSandY(x) - 10;
    } else if (spec.habit === 'anemone' && insideTank) {
      x = this.scenery.anemone.x + (Math.random() - 0.5) * 90;
    } else if (spec.habit === 'seahorse' && insideTank) {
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
      phase: Math.random() * Math.PI * 2,
      targetX: 80 + Math.random() * (w - 160),
      targetY: y,
      retargetTimer: 1.5 + Math.random() * 3.5,
      stayTimer: 26 + Math.random() * 36, // 停留一段時間後優雅游離換班
      leaving: false,
      leaveDir: Math.random() < 0.5 ? 1 : -1,
      eatenCount: 0,
      belly: 0,           // 0 ~ 1（吃飽肚子變圓）
      digestTimer: 0,
      puff: 0,            // 河豚膨脹度 0 ~ 1
      puffHold: 0,
      breathTimer: 12 + Math.random() * 14, // 海龜換氣倒數
      breathing: false,
      spookTimer: 0,
      happyTimer: 0,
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

  onGlassTap(x, y, strength = 1.0) {
    this.scenery.addShockwave(x, y, strength);
    let puffed = false;

    for (const c of this.creatures) {
      const dx = c.x - x;
      const dy = c.y - y;
      const dist = Math.hypot(dx, dy);

      if (c.spec.habit === 'puffer' && dist < 240) {
        c.puffHold = 4.2;
        puffed = true;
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

    if (puffed) {
      this.onSpook('霓虹河豚');
    }
  }

  getStats() {
    const active = this.getActiveCreatures();
    const fullCount = active.filter((c) => c.eatenCount >= c.spec.maxFull).length;
    return {
      creatures: active.length,
      fullCount,
      foodCount: this.food.items.length,
      totalEaten: this.totalEaten,
    };
  }

  update(dt, time) {
    const w = this.scenery.w;
    const waterTop = TANK_CONFIG.waterSurfaceY + 22;
    const waterBot = this.scenery.h - 70;
    const span = Math.max(120, waterBot - waterTop);

    // 定期補位輪換生物
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this._trySpawnReplacement();
      this.spawnTimer = 3.2 + Math.random() * 2.5;
    }

    const lure = this.scenery.lure;

    for (let i = this.creatures.length - 1; i >= 0; i--) {
      const c = this.creatures[i];
      const s = c.spec;

      c.happyTimer = Math.max(0, c.happyTimer - dt);
      c.spookTimer = Math.max(0, c.spookTimer - dt);

      // 河豚膨脹平滑動畫
      if (c.puffHold > 0) {
        c.puffHold -= dt;
        c.puff = Math.min(1, c.puff + dt * 4.5);
      } else {
        c.puff = Math.max(0, c.puff - dt * 1.1);
      }

      // 消化系統：吃飽後緩慢消化變回飢餓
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

      // 停留倒數（僅在自動輪班模式下，且缸內無飼料時才自然換班）
      if (this.autoRotate && this.food.items.length === 0) {
        c.stayTimer -= dt;
      }
      if (this.autoRotate && c.stayTimer <= 0 && !c.leaving && this.getActiveCreatures().length > 4) {
        c.leaving = true;
        c.leaveDir = c.x > w * 0.5 ? 1 : -1;
      }

      // 1. 尋找最近可吃飼料
      let targetFood = null;
      if (!isFull && !c.leaving && c.spookTimer <= 0 && s.habit !== 'jelly') {
        let bestScore = Infinity;
        for (const f of this.food.items) {
          if (f.eaten) continue;
          if (s.habit === 'crab' && !f.onSand && f.y < waterBot - 48) continue;
          const d = Math.hypot(f.x - c.x, f.y - c.y);
          const score = d / (f.type.attractiveness || 1);
          if (score < bestScore && d < 320) {
            bestScore = score;
            targetFood = f;
          }
        }
      }

      // 2. 決定目標點與速度
      let desiredVx = c.vx;
      let desiredVy = c.vy;

      if (c.leaving) {
        const exitSpeed = c.manualLeave ? Math.max(85, s.speed * 2.1) : s.speed * 1.05;
        desiredVx = c.leaveDir * exitSpeed;
        desiredVy = Math.sin(time * 2 + c.phase) * 8;
        if (c.x < -s.radius - 60 || c.x > w + s.radius + 60) {
          this.creatures.splice(i, 1);
          continue;
        }
      } else if (s.habit === 'crab') {
        // 沙地螃蟹：只在沙地上左右橫行
        if (targetFood) {
          const dx = targetFood.x - c.x;
          desiredVx = Math.sign(dx) * Math.min(s.chaseSpeed, Math.abs(dx) * 3);
        } else {
          c.retargetTimer -= dt;
          if (c.retargetTimer <= 0 || Math.abs(c.targetX - c.x) < 12) {
            c.targetX = 55 + Math.random() * (w - 110);
            c.retargetTimer = 2.5 + Math.random() * 4.5;
          }
          const dx = c.targetX - c.x;
          desiredVx = Math.abs(dx) < 8 ? 0 : Math.sign(dx) * s.speed;
        }
        desiredVy = 0;
      } else if (s.habit === 'jelly') {
        // 水母：垂直脈動漂浮
        const pulseLift = Math.max(0, Math.sin(time * 3.0 + c.phase));
        c.retargetTimer -= dt;
        if (c.retargetTimer <= 0) {
          c.targetX = 70 + Math.random() * (w - 140);
          c.targetY = waterTop + (0.18 + Math.random() * 0.48) * span;
          c.retargetTimer = 4 + Math.random() * 5;
        }
        desiredVx = Math.max(-18, Math.min(18, (c.targetX - c.x) * 0.25));
        desiredVy = (c.targetY - c.y) * 0.35 - pulseLift * 18 + 9;
      } else if (targetFood) {
        // 搶食模式！
        const dx = targetFood.x - c.x;
        const dy = targetFood.y - c.y;
        const dist = Math.hypot(dx, dy) || 1;
        desiredVx = (dx / dist) * s.chaseSpeed;
        desiredVy = (dy / dist) * s.chaseSpeed;

        // 吃到飼料判定
        if (dist < s.radius * 0.72 + 7) {
          targetFood.eaten = true;
          c.eatenCount = Math.min(s.maxFull, c.eatenCount + 1);
          c.digestTimer = 0;
          c.happyTimer = 1.1;
          this.totalEaten += 1;
          this.food.spawnEatSparkle(targetFood.x, targetFood.y, s.palette);
          this.scenery.spawnBubble(c.x + c.facing * 10, c.y - 4, 2.0);
          this.onFishAte(s.name, targetFood.type.id, this.totalEaten);
        }
      } else if (lure.active && c.spookTimer <= 0 && s.habit !== 'seahorse') {
        // 追逐手機霓虹逗魚光點！
        const dx = lure.x - c.x;
        const dy = lure.y - c.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist > 34) {
          desiredVx = (dx / dist) * s.chaseSpeed * 0.82;
          desiredVy = (dy / dist) * s.chaseSpeed * 0.82;
        } else {
          // 圍繞光點打轉
          desiredVx = (-dy / dist) * s.speed;
          desiredVy = (dx / dist) * s.speed;
        }
      } else {
        // 各自習性巡游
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
          const cruise = isFull ? s.speed * 0.72 : s.speed;
          desiredVx = (dx / dist) * cruise;
          desiredVy = (dy / dist) * cruise + Math.sin(time * 2.1 + c.phase) * 5;
        }
      }

      // 3. 螃蟹額外觸底吃食判定
      if (s.habit === 'crab' && targetFood && Math.hypot(targetFood.x - c.x, targetFood.y - c.y) < 22) {
        targetFood.eaten = true;
        c.eatenCount = Math.min(s.maxFull, c.eatenCount + 1);
        c.digestTimer = 0;
        c.happyTimer = 1.1;
        this.totalEaten += 1;
        this.food.spawnEatSparkle(targetFood.x, targetFood.y, s.palette);
        this.onFishAte(s.name, targetFood.type.id, this.totalEaten);
      }

      // 4. 群體避讓（平時互相禮讓，搶食時減弱避讓）
      if (!c.leaving && s.habit !== 'crab') {
        const sepWeight = targetFood ? 0.25 : 1.0;
        for (const other of this.creatures) {
          if (other === c || other.spec.habit === 'crab') continue;
          const dx = c.x - other.x;
          const dy = c.y - other.y;
          const minDist = (s.radius + other.spec.radius) * 1.15;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.1 && dist < minDist) {
            const push = ((minDist - dist) / minDist) * 42 * sepWeight;
            desiredVx += (dx / dist) * push;
            desiredVy += (dy / dist) * push;
          }
        }
      }

      // 5. 平滑轉向與更新座標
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
        const botLim = this.scenery.getSandY(c.x) - s.radius * 0.65 - 6;
        if (c.y < topLim) { c.y = topLim; c.vy = Math.abs(c.vy) * 0.3; }
        if (c.y > botLim) { c.y = botLim; c.vy = -Math.abs(c.vy) * 0.3; }
      }

      // 朝向與仰角
      if (Math.abs(c.vx) > 4) {
        c.facing = c.vx >= 0 ? 1 : -1;
      }
      const targetTilt = Math.max(-0.38, Math.min(0.38, (c.vy / (Math.abs(c.vx) + 40)) * c.facing * 0.7));
      c.tilt += (targetTilt - c.tilt) * Math.min(1, dt * 6);
    }
  }

  draw(ctx, time) {
    for (const c of this.creatures) {
      drawCreature(ctx, c, time);
    }
  }
}
