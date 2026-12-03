// 魚食罐 2D 物理模擬（對齊 m5-aquarium 的輕量設計）
// 特色：瓶壁與瓶肩約束、傾斜自動翻蓋、瓶口限流（滿罐約 8 秒倒空）、立起自動補滿至 2/3

import { JAR_CONFIG } from '../shared/config.js';

// 瓶身半徑函數（y 軸：-1.15 瓶底 → +1.15 瓶口）
export function jarRadiusAt(y) {
  if (y < -1.12) return 0.72;
  if (y < 0.55) return 0.80;                     // 圓柱罐身
  if (y < 0.88) {                                 // 瓶肩收口
    const t = (y - 0.55) / (0.88 - 0.55);
    return 0.80 - t * 0.34;
  }
  return 0.46;                                    // 瓶頸
}

export class JarPhysics {
  constructor() {
    this.particles = [];      // 瓶內顆粒
    this.falling = [];        // 已倒出瓶口、正在向下飄落的顆粒（視覺效果）
    this.lidAngle = 0;        // 蓋子打開角度 (0 ~ 1.45 rad)
    this.pourAccumulator = 0; // 瓶口限流計時器
    this.refillAccumulator = 0;
    this.fillCapacity = JAR_CONFIG.particleCount;
    this.resetFull();
  }

  resetFull() {
    this.particles = [];
    this.falling = [];
    const cols = 10;
    for (let i = 0; i < this.fillCapacity; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = ((col / (cols - 1)) - 0.5) * 1.25 + (Math.random() - 0.5) * 0.08;
      const y = -1.04 + row * 0.105 + (Math.random() - 0.5) * 0.03;
      this.particles.push({
        x,
        y: Math.min(0.32, y),
        z: (Math.random() - 0.5) * 0.65,
        vx: 0,
        vy: 0,
        r: 0.055 + Math.random() * 0.015,
      });
    }
  }

  get fillRatio() {
    return this.particles.length / this.fillCapacity;
  }

  /**
   * 每幀步進物理
   * @param {number} dt 秒
   * @param {number} tiltDeg 傾斜角度（負數向左倒、正數向右倒，範圍 -115 ~ +115）
   * @returns {number} 本幀新倒出的飼料粒數
   */
  step(dt, tiltDeg) {
    const absTilt = Math.abs(tiltDeg);
    const tiltRad = (tiltDeg * Math.PI) / 180;

    // 1. 瓶蓋自動翻開（傾斜超過門檻越狠，開越大）
    const targetLid = absTilt > JAR_CONFIG.pourStartDeg
      ? Math.min(1.48, ((absTilt - JAR_CONFIG.pourStartDeg) / 55) * 1.48)
      : 0;
    this.lidAngle += (targetLid - this.lidAngle) * Math.min(1, dt * 10);

    // 2. 重力投影到瓶身局部座標 (x: 右, y: 上)
    const g = 7.2;
    const gx = Math.sin(tiltRad) * g;
    const gy = -Math.cos(tiltRad) * g;

    const list = this.particles;
    const n = list.length;

    // 積分與瓶壁約束
    for (let i = 0; i < n; i++) {
      const p = list[i];
      p.vx = (p.vx + gx * dt) * Math.pow(0.28, dt);
      p.vy = (p.vy + gy * dt) * Math.pow(0.28, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // 瓶底限制
      if (p.y < -1.10 + p.r) {
        p.y = -1.10 + p.r;
        if (p.vy < 0) p.vy *= -0.18;
      }

      // 瓶蓋未開時，瓶頂封閉
      const topLimit = this.lidAngle > 0.25 ? 1.15 : 1.02;
      if (p.y > topLimit - p.r) {
        p.y = topLimit - p.r;
        if (p.vy > 0) p.vy *= -0.15;
      }

      // 側壁約束（考慮 3D 圓柱截面深度 z）
      const maxR = Math.max(0.14, jarRadiusAt(p.y) - p.r * 1.25);
      const r2 = p.x * p.x + p.z * p.z;
      if (r2 > maxR * maxR) {
        const d = Math.sqrt(r2) || 1;
        const scale = maxR / d;
        p.x *= scale;
        p.z *= scale;
        p.vx *= -0.2;
      }
    }

    // 簡易顆粒間排斥（1 次疊代即可呈現流沙堆積感，效能極佳）
    const minDist = 0.115;
    const minDist2 = minDist * minDist;
    for (let i = 0; i < n; i++) {
      const a = list[i];
      for (let j = i + 1; j < n; j++) {
        const b = list[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0.00001 && d2 < minDist2) {
          const d = Math.sqrt(d2);
          const push = (minDist - d) * 0.36;
          const nx = dx / d;
          const ny = dy / d;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
    }

    // 3. 瓶口限流傾倒：根據傾斜程度按穩定速率從最接近瓶口的顆粒倒出
    let pouredCount = 0;
    if (absTilt >= JAR_CONFIG.pourStartDeg && list.length > 0) {
      const intensity = Math.min(
        1,
        (absTilt - JAR_CONFIG.pourStartDeg) / (JAR_CONFIG.pourFullDeg - JAR_CONFIG.pourStartDeg)
      );
      const rate = 2.5 + intensity * (JAR_CONFIG.maxPourPerSec - 2.5);
      this.pourAccumulator += rate * dt;

      while (this.pourAccumulator >= 1 && list.length > 0) {
        this.pourAccumulator -= 1;
        // 挑出最靠近瓶口（y 最大）的顆粒倒出
        let topIdx = 0;
        for (let i = 1; i < list.length; i++) {
          if (list[i].y > list[topIdx].y) topIdx = i;
        }
        const [out] = list.splice(topIdx, 1);
        pouredCount++;

        // 轉換成世界空間下落動畫粒子（在 jar-scene 中跟隨瓶身旋轉計算）
        this.falling.push({
          x: Math.sign(tiltDeg || 1) * 0.14 + (Math.random() - 0.5) * 0.24,
          y: 1.18,
          z: out.z * 0.4,
          vx: Math.sign(tiltDeg || 1) * (0.4 + Math.random() * 0.6),
          vy: 0.6 + Math.random() * 0.6,
          age: 0,
          maxAge: 1.15,
          r: out.r,
        });
      }
    } else {
      this.pourAccumulator = 0;
    }

    // 4. 立起來自動補滿（對齊 m5-aquarium 的「立起來自動裝滿」）
    if (absTilt <= JAR_CONFIG.refillDeg && list.length < this.fillCapacity) {
      this.refillAccumulator += JAR_CONFIG.refillRate * dt;
      while (this.refillAccumulator >= 1 && list.length < this.fillCapacity) {
        this.refillAccumulator -= 1;
        list.push({
          x: (Math.random() - 0.5) * 0.65,
          y: 0.72 + Math.random() * 0.18,
          z: (Math.random() - 0.5) * 0.5,
          vx: (Math.random() - 0.5) * 0.2,
          vy: -1.4,
          r: 0.055 + Math.random() * 0.015,
        });
      }
    } else {
      this.refillAccumulator = 0;
    }

    // 5. 更新正在落下螢幕外的顆粒
    for (let i = this.falling.length - 1; i >= 0; i--) {
      const f = this.falling[i];
      f.age += dt;
      if (f.age >= f.maxAge) {
        this.falling.splice(i, 1);
        continue;
      }
      f.vx += gx * 0.9 * dt;
      f.vy += gy * 0.9 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    }

    return pouredCount;
  }
}
