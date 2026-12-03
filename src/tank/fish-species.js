// 11 種海洋生物定義與霓虹線稿繪製
// 特色：每種生物有專屬色彩、水層、名額權重、進食容量與動態線稿（搖尾、圓肚、河豚膨脹、燈籠魚發光誘餌）

import { NEON_PALETTE } from '../shared/config.js';
import { neonCircle, neonDot, neonLine, neonStroke } from './neon-draw.js';

export const SPECIES = [
  {
    id: 'angelfish',
    name: '神仙魚',
    kind: 'fish',
    slots: 1,
    palette: NEON_PALETTE.cyan,
    accent: NEON_PALETTE.magenta,
    layer: [0.22, 0.62],
    speed: 36,
    chaseSpeed: 84,
    radius: 24,
    maxFull: 3,
    habit: 'kelp',
  },
  {
    id: 'clownfish',
    name: '小丑魚',
    kind: 'fish',
    slots: 1,
    palette: NEON_PALETTE.coral,
    accent: NEON_PALETTE.white,
    layer: [0.56, 0.80],
    speed: 44,
    chaseSpeed: 98,
    radius: 17,
    maxFull: 3,
    habit: 'anemone',
  },
  {
    id: 'puffer',
    name: '霓虹河豚',
    kind: 'fish',
    slots: 1,
    palette: NEON_PALETTE.amber,
    accent: NEON_PALETTE.lime,
    layer: [0.34, 0.72],
    speed: 34,
    chaseSpeed: 76,
    radius: 20,
    maxFull: 4,
    habit: 'puffer',
  },
  {
    id: 'turtle',
    name: '霓虹海龜',
    kind: 'fish',
    slots: 2,
    palette: NEON_PALETTE.teal,
    accent: NEON_PALETTE.lime,
    layer: [0.24, 0.58],
    speed: 32,
    chaseSpeed: 68,
    radius: 30,
    maxFull: 4,
    habit: 'breather',
  },
  {
    id: 'shark',
    name: '賽博鯊魚',
    kind: 'fish',
    slots: 2,
    palette: NEON_PALETTE.blue,
    accent: NEON_PALETTE.cyan,
    layer: [0.18, 0.46],
    speed: 60,
    chaseSpeed: 122,
    radius: 38,
    maxFull: 5,
    habit: 'cruiser',
  },
  {
    id: 'goldfish',
    name: '流光金魚',
    kind: 'fish',
    slots: 1,
    palette: NEON_PALETTE.gold,
    accent: NEON_PALETTE.coral,
    layer: [0.26, 0.64],
    speed: 40,
    chaseSpeed: 92,
    radius: 20,
    maxFull: 3,
    habit: 'wander',
  },
  {
    id: 'angler',
    name: '深海燈籠魚',
    kind: 'fish',
    slots: 1,
    palette: NEON_PALETTE.violet,
    accent: NEON_PALETTE.gold,
    layer: [0.58, 0.82],
    speed: 30,
    chaseSpeed: 78,
    radius: 22,
    maxFull: 4,
    habit: 'deep',
  },
  {
    id: 'tetras',
    name: '霓虹燈魚群',
    kind: 'fish',
    slots: 1,
    palette: NEON_PALETTE.cyan,
    accent: NEON_PALETTE.coral,
    layer: [0.20, 0.52],
    speed: 58,
    chaseSpeed: 125,
    radius: 22,
    maxFull: 4,
    habit: 'school',
  },
  {
    id: 'jellyfish',
    name: '發光水母',
    kind: 'visitor',
    slots: 1,
    palette: NEON_PALETTE.magenta,
    accent: NEON_PALETTE.violet,
    layer: [0.20, 0.65],
    speed: 18,
    chaseSpeed: 28,
    radius: 22,
    maxFull: 2,
    habit: 'jelly',
  },
  {
    id: 'seahorse',
    name: '霓虹海馬',
    kind: 'visitor',
    slots: 1,
    palette: NEON_PALETTE.gold,
    accent: NEON_PALETTE.teal,
    layer: [0.46, 0.74],
    speed: 16,
    chaseSpeed: 38,
    radius: 16,
    maxFull: 2,
    habit: 'seahorse',
  },
  {
    id: 'crab',
    name: '沙地螃蟹',
    kind: 'visitor',
    slots: 1,
    palette: NEON_PALETTE.coral,
    accent: NEON_PALETTE.amber,
    layer: [0.85, 0.92],
    speed: 28,
    chaseSpeed: 64,
    radius: 16,
    maxFull: 3,
    habit: 'crab',
  },
];

export function drawCreature(ctx, entity, time) {
  const { spec, x, y, facing, phase, belly, puff, tilt } = entity;
  const wag = Math.sin(time * 7.5 + phase);
  const slowWag = Math.sin(time * 3.4 + phase);

  ctx.save();
  ctx.translate(x, y);

  if (spec.id !== 'jellyfish' && spec.id !== 'crab' && spec.id !== 'seahorse') {
    ctx.rotate(tilt || 0);
  }
  if (spec.id !== 'jellyfish' && spec.id !== 'crab') {
    ctx.scale(facing, 1);
  }

  switch (spec.id) {
    case 'angelfish': drawAngelfish(ctx, spec, wag, belly); break;
    case 'clownfish': drawClownfish(ctx, spec, wag, belly); break;
    case 'puffer':    drawPuffer(ctx, spec, wag, belly, puff); break;
    case 'turtle':    drawTurtle(ctx, spec, slowWag); break;
    case 'shark':     drawShark(ctx, spec, wag, belly); break;
    case 'goldfish':  drawGoldfish(ctx, spec, wag, belly); break;
    case 'angler':    drawAngler(ctx, spec, wag, belly, time, phase); break;
    case 'tetras':    drawTetras(ctx, spec, time, phase); break;
    case 'jellyfish': drawJellyfish(ctx, spec, time, phase); break;
    case 'seahorse':  drawSeahorse(ctx, spec, slowWag); break;
    case 'crab':      drawCrab(ctx, spec, time, phase, entity.vx); break;
  }

  // 吃飽愛心/閃星指示（淡淡一閃）
  if (entity.happyTimer > 0) {
    const a = Math.min(1, entity.happyTimer);
    const lift = (1.1 - entity.happyTimer) * 14;
    neonDot(ctx, NEON_PALETTE.white, 0, -spec.radius - 8 - lift, 2.0, a * 0.9);
  }

  ctx.restore();
}

function drawAngelfish(ctx, s, wag, belly) {
  const b = belly * 4.5;
  // 菱形高身軀 + 飄逸背腹鰭
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(22, 0);
    c.quadraticCurveTo(8, -14, -6, -34 + wag * 3);
    c.quadraticCurveTo(-8, -12, -18, 0);
    c.quadraticCurveTo(-8, 13 + b, -6, 33 + b * 0.6 - wag * 3);
    c.quadraticCurveTo(8, 14 + b, 22, 0);
  }, 1.7);

  // 尾鰭
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(-17, 0);
    c.lineTo(-29, -9 + wag * 4);
    c.quadraticCurveTo(-24, 0, -29, 9 + wag * 4);
    c.closePath();
  }, 1.4);

  // 霓虹條紋
  neonLine(ctx, s.accent, 6, -13, 5, 13 + b * 0.7, 1.3, 0.85);
  neonLine(ctx, s.accent, -4, -20, -5, 20 + b * 0.6, 1.3, 0.85);
  // 眼睛
  neonDot(ctx, NEON_PALETTE.white, 13, -2, 2.0);
}

function drawClownfish(ctx, s, wag, belly) {
  const b = belly * 4.2;
  // 圓潤身體
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(18, 0);
    c.quadraticCurveTo(10, -11, -4, -10);
    c.quadraticCurveTo(-15, -7, -18, 0);
    c.quadraticCurveTo(-14, 9 + b, -2, 11 + b);
    c.quadraticCurveTo(11, 11 + b, 18, 0);
  }, 1.7);

  // 圓尾鰭與背鰭
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(-17, 0);
    c.quadraticCurveTo(-27, -10 + wag * 3.5, -26, wag * 2.5);
    c.quadraticCurveTo(-27, 10 + wag * 3.5, -17, 0);
  }, 1.4);
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(4, -10);
    c.quadraticCurveTo(-3, -18, -11, -9);
  }, 1.2);

  // 招牌白霓虹條紋
  neonStroke(ctx, s.accent, (c) => {
    c.moveTo(7, -8.5);
    c.quadraticCurveTo(5, 0, 6.5, 9 + b * 0.7);
    c.moveTo(-4, -9.5);
    c.quadraticCurveTo(-6, 0, -4, 10 + b * 0.8);
  }, 1.5, 0.92);

  neonDot(ctx, NEON_PALETTE.white, 12, -2, 1.9);
}

function drawPuffer(ctx, s, wag, belly, puff) {
  const p = puff || 0;
  const rx = 16 + p * 11 + belly * 2.5;
  const ry = 13 + p * 13 + belly * 4.0;

  // 圓滾身體
  neonStroke(ctx, s.palette, (c) => {
    c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  }, 1.8);

  // 受驚膨脹時冒出霓虹小刺！
  if (p > 0.08) {
    const spikeCount = 12;
    const spikeLen = 4 + p * 8;
    neonStroke(ctx, s.accent, (c) => {
      for (let i = 0; i < spikeCount; i++) {
        const a = (Math.PI * 2 * i) / spikeCount;
        const x1 = Math.cos(a) * rx;
        const y1 = Math.sin(a) * ry;
        const x2 = Math.cos(a) * (rx + spikeLen);
        const y2 = Math.sin(a) * (ry + spikeLen);
        c.moveTo(x1, y1);
        c.lineTo(x2, y2);
      }
    }, 1.3, Math.min(1, p * 1.4));
  }

  // 小尾鰭 + 小胸鰭
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(-rx, 0);
    c.lineTo(-rx - 9, -6 + wag * 3);
    c.lineTo(-rx - 9, 6 + wag * 3);
    c.closePath();
  }, 1.3);

  neonStroke(ctx, s.accent, (c) => {
    c.moveTo(-2, 2);
    c.quadraticCurveTo(-9, 6 + wag * 2.5, -5, 10);
  }, 1.1, 0.85);

  // 呆萌大眼 + 嘟嘟嘴
  neonCircle(ctx, NEON_PALETTE.white, rx * 0.45, -ry * 0.25, 2.8 + p * 0.8, 1.2);
  neonDot(ctx, NEON_PALETTE.white, rx * 0.50, -ry * 0.25, 1.1);
  neonLine(ctx, s.accent, rx - 1, 2, rx + 3, 2, 1.4);
}

function drawTurtle(ctx, s, slowWag) {
  // 龜殼（拱背）
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(16, 3);
    c.quadraticCurveTo(6, -18, -18, -10);
    c.quadraticCurveTo(-24, -4, -22, 4);
    c.lineTo(16, 3);
  }, 1.8);

  // 六邊形霓虹甲紋
  neonStroke(ctx, s.accent, (c) => {
    c.moveTo(-12, -10); c.lineTo(-4, -4); c.lineTo(6, -6);
    c.moveTo(-4, -4); c.lineTo(-5, 3);
    c.moveTo(6, -6); c.lineTo(8, 3);
  }, 1.1, 0.78);

  // 頭頸
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(16, -2);
    c.quadraticCurveTo(28, -9, 31, -2);
    c.quadraticCurveTo(30, 5, 16, 4);
  }, 1.5);
  neonDot(ctx, NEON_PALETTE.white, 26, -3, 1.8);

  // 前後划水鰭（慢拍動）
  const flap = slowWag * 9;
  neonStroke(ctx, s.accent, (c) => {
    c.moveTo(10, 4);
    c.quadraticCurveTo(14, 15 + flap, -4, 18 + flap * 0.7);
    c.quadraticCurveTo(1, 9, 4, 4);
  }, 1.5);
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(-16, 4);
    c.quadraticCurveTo(-22, 12 - flap * 0.5, -28, 9 - flap * 0.4);
  }, 1.3);
}

function drawShark(ctx, s, wag, belly) {
  const b = belly * 4.5;
  // 流線型鯊魚身 + 招牌高背鰭
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(42, 1);
    c.quadraticCurveTo(22, -13, 4, -12);
    c.lineTo(-4, -28); // 背鰭尖
    c.quadraticCurveTo(-8, -14, -14, -10);
    c.lineTo(-34, -4 + wag * 3);
    c.lineTo(-48, -17 + wag * 6); // 新月尾上葉
    c.quadraticCurveTo(-40, 0 + wag * 4, -45, 14 + wag * 6); // 尾下葉
    c.lineTo(-33, 4 + wag * 3);
    c.quadraticCurveTo(-12, 12 + b, 12, 11 + b);
    c.quadraticCurveTo(28, 9, 42, 1);
  }, 1.85);

  // 胸鰭 + 腮裂 + 銳利眼
  neonStroke(ctx, s.accent, (c) => {
    c.moveTo(12, 7 + b * 0.5);
    c.lineTo(-2, 23 + b * 0.4);
    c.lineTo(-6, 9 + b * 0.5);
  }, 1.4);

  neonStroke(ctx, s.accent, (c) => {
    for (let i = 0; i < 3; i++) {
      const gx = 17 - i * 4.5;
      c.moveTo(gx, -3);
      c.lineTo(gx - 1, 5);
    }
  }, 1.1, 0.78);

  neonDot(ctx, NEON_PALETTE.white, 30, -3, 2.0);
}

function drawGoldfish(ctx, s, wag, belly) {
  const b = belly * 4.5;
  // 圓鼓身軀
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(18, 0);
    c.quadraticCurveTo(8, -13, -8, -10);
    c.quadraticCurveTo(-16, -4, -16, 0);
    c.quadraticCurveTo(-14, 11 + b, 0, 12 + b);
    c.quadraticCurveTo(12, 11 + b, 18, 0);
  }, 1.7);

  // 雙層飄逸紗尾
  neonStroke(ctx, s.accent, (c) => {
    c.moveTo(-16, 0);
    c.quadraticCurveTo(-26, -16 + wag * 5, -36, -12 + wag * 7);
    c.quadraticCurveTo(-28, -2 + wag * 4, -33, 4 + wag * 5);
    c.quadraticCurveTo(-26, 16 + wag * 5, -16, 2);
  }, 1.4, 0.92);

  // 高背鰭
  neonStroke(ctx, s.accent, (c) => {
    c.moveTo(5, -11);
    c.quadraticCurveTo(-4, -21, -12, -9);
  }, 1.2, 0.85);

  neonDot(ctx, NEON_PALETTE.white, 11, -3, 2.1);
}

function drawAngler(ctx, s, wag, belly, time, phase) {
  const b = belly * 4;
  // 深海奇異大頭身形
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(18, -4);
    c.quadraticCurveTo(6, -18, -12, -12);
    c.lineTo(-22, 0);
    c.quadraticCurveTo(-14, 15 + b, 4, 15 + b);
    c.quadraticCurveTo(18, 13 + b, 21, 5);
    c.lineTo(13, 2);
    c.lineTo(18, -4);
  }, 1.8);

  // 小尖牙
  neonStroke(ctx, NEON_PALETTE.white, (c) => {
    c.moveTo(15, 2); c.lineTo(17, -1);
    c.moveTo(18, 4); c.lineTo(20, 1);
  }, 1.0, 0.9);

  // 尾鰭
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(-22, 0);
    c.lineTo(-31, -8 + wag * 3.5);
    c.lineTo(-31, 8 + wag * 3.5);
    c.closePath();
  }, 1.3);

  // 頭頂發光釣竿與閃爍誘餌 (Esca)
  const bob = Math.sin(time * 4.5 + phase) * 3;
  const lureX = 29;
  const lureY = -8 + bob;
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(8, -14);
    c.quadraticCurveTo(24, -28, lureX, lureY);
  }, 1.2, 0.85);

  const pulse = 2.6 + Math.sin(time * 8 + phase) * 1.1;
  neonCircle(ctx, s.accent, lureX, lureY, pulse + 2.5, 1.0, 0.55);
  neonDot(ctx, s.accent, lureX, lureY, pulse, 1.0);
  neonDot(ctx, NEON_PALETTE.white, 10, -6, 2.0);
}

function drawTetras(ctx, s, time, phase) {
  // 4 隻同步游動的小霓虹燈魚
  const offsets = [
    [0, 0],
    [-16, -11],
    [-14, 11],
    [-30, -2],
  ];
  offsets.forEach(([ox, oy], idx) => {
    const w = Math.sin(time * 10 + phase + idx * 1.3) * 2.2;
    const dy = Math.sin(time * 3.2 + idx * 1.7) * 2.5;
    const x = ox;
    const y = oy + dy;
    // 上半身電光藍
    neonStroke(ctx, s.palette, (c) => {
      c.moveTo(x + 9, y);
      c.quadraticCurveTo(x + 2, y - 4.5, x - 7, y);
      c.lineTo(x - 12, y - 3.5 + w);
      c.moveTo(x - 7, y);
      c.lineTo(x - 12, y + 3.5 + w);
    }, 1.3);
    // 下半身霓虹紅線
    neonLine(ctx, s.accent, x + 5, y + 2, x - 6, y + 2, 1.2, 0.9);
    neonDot(ctx, NEON_PALETTE.white, x + 5.5, y - 0.8, 1.1);
  });
}

function drawJellyfish(ctx, s, time, phase) {
  const pulse = Math.sin(time * 3.0 + phase);
  const rx = 18 - pulse * 2.5;
  const ry = 14 + pulse * 2.2;

  // 傘蓋
  neonStroke(ctx, s.palette, (c) => {
    c.ellipse(0, 0, rx, ry, 0, Math.PI, 0);
    c.quadraticCurveTo(rx * 0.5, 4, 0, 1);
    c.quadraticCurveTo(-rx * 0.5, 4, -rx, 0);
  }, 1.7);

  // 內傘光環
  neonStroke(ctx, s.accent, (c) => {
    c.ellipse(0, -2, rx * 0.55, ry * 0.5, 0, Math.PI, 0);
  }, 1.1, 0.7);

  // 5 條飄逸觸鬚
  for (let i = -2; i <= 2; i++) {
    const sx = i * (rx * 0.34);
    const len = 28 + (2 - Math.abs(i)) * 7;
    neonStroke(ctx, i % 2 === 0 ? s.palette : s.accent, (c) => {
      c.moveTo(sx, 2);
      for (let k = 1; k <= 5; k++) {
        const t = k / 5;
        const sway = Math.sin(time * 4.2 + phase + i * 0.8 - t * 3.2) * (6 * t);
        c.lineTo(sx + sway, 2 + len * t);
      }
    }, 1.15, 0.8);
  }
}

function drawSeahorse(ctx, s, slowWag) {
  // 經典 S 型直立身軀與捲曲尾巴
  neonStroke(ctx, s.palette, (c) => {
    c.moveTo(11, -13); // 長吻部
    c.lineTo(4, -14);
    c.quadraticCurveTo(1, -20, -4, -16); // 頭頂
    c.quadraticCurveTo(-8, -10, -4, -4); // 頸彎
    c.quadraticCurveTo(7, 4, 0, 14);     // 凸肚
    c.quadraticCurveTo(-5, 22, 2, 26);   // 捲尾
    c.quadraticCurveTo(7, 25, 5, 20);
  }, 1.65);

  // 背鰭微顫
  neonStroke(ctx, s.accent, (c) => {
    c.moveTo(-5, -2);
    c.quadraticCurveTo(-13 + slowWag * 2.5, 2, -6, 7);
  }, 1.2, 0.9);

  neonDot(ctx, NEON_PALETTE.white, 2, -14, 1.7);
}

function drawCrab(ctx, s, time, phase, vx) {
  const walk = Math.abs(vx || 0) > 2 ? Math.sin(time * 16 + phase) : Math.sin(time * 2.5 + phase) * 0.25;
  const pinch = Math.sin(time * 4.5 + phase) * 2.5;

  // 甲殼
  neonStroke(ctx, s.palette, (c) => {
    c.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
  }, 1.7);

  // 兩支高舉大螯
  for (const dir of [-1, 1]) {
    neonStroke(ctx, s.accent, (c) => {
      c.moveTo(dir * 10, -5);
      c.lineTo(dir * 16, -13 + pinch * dir * 0.4);
      c.lineTo(dir * 12, -19);
      c.moveTo(dir * 16, -13 + pinch * dir * 0.4);
      c.lineTo(dir * 20, -18);
    }, 1.45);
  }

  // 左右各 3 隻步足
  for (const dir of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const lift = ((k + (dir > 0 ? 1 : 0)) % 2 === 0 ? walk : -walk) * 3.5;
      const bx = dir * (9 + k * 2.5);
      const by = 3 + k * 2;
      neonStroke(ctx, s.palette, (c) => {
        c.moveTo(bx, by);
        c.lineTo(bx + dir * 7, by + 5 + lift);
        c.lineTo(bx + dir * 10, by + 10 + lift);
      }, 1.15, 0.85);
    }
  }

  // 突出小眼柄
  neonLine(ctx, s.accent, -5, -8, -6, -13, 1.2);
  neonLine(ctx, s.accent, 5, -8, 6, -13, 1.2);
  neonDot(ctx, NEON_PALETTE.white, -6, -14, 1.6);
  neonDot(ctx, NEON_PALETTE.white, 6, -14, 1.6);
}
