// 15 種海洋生物定義與發光線稿繪製（含 4 種原創港風／東方賽博生物＋煉金變異特效）
// 原創生物：流光錦鯉、賽博金龍魚、機械電子章魚、流光水墨海龍
// 變異特效：⚡ 電弧超頻、👑 龍王金冠、🌈 幻彩彩虹、星塵拖尾、變異魚苗縮放

import { GLOW_PALETTE } from '../shared/config.js';
import { glowCircle, glowDot, glowLine, glowStroke } from './glow-draw.js';

export const SPECIES = [
  // ---- 🏮 原創港風／東方賽博系列 ----
  {
    id: 'koi',
    name: '流光錦鯉',
    kind: 'fish',
    tag: '原創',
    slots: 1,
    palette: GLOW_PALETTE.white,
    accent: GLOW_PALETTE.crimson,
    layer: [0.22, 0.58],
    speed: 42,
    chaseSpeed: 96,
    radius: 24,
    maxFull: 4,
    habit: 'wander',
  },
  {
    id: 'arowana',
    name: '賽博金龍魚',
    kind: 'fish',
    tag: '原創·大型',
    slots: 2,
    palette: GLOW_PALETTE.gold,
    accent: GLOW_PALETTE.crimson,
    layer: [0.16, 0.44],
    speed: 52,
    chaseSpeed: 112,
    radius: 36,
    maxFull: 5,
    habit: 'cruiser',
  },
  {
    id: 'cyber_octo',
    name: '機械電子章魚',
    kind: 'visitor',
    tag: '原創',
    slots: 1,
    palette: GLOW_PALETTE.violet,
    accent: GLOW_PALETTE.cyan,
    layer: [0.46, 0.78],
    speed: 28,
    chaseSpeed: 68,
    radius: 24,
    maxFull: 4,
    habit: 'octopus',
  },
  {
    id: 'star_dragon',
    name: '流光水墨海龍',
    kind: 'fish',
    tag: '原創·傳說',
    slots: 2,
    palette: GLOW_PALETTE.teal,
    accent: GLOW_PALETTE.gold,
    layer: [0.18, 0.56],
    speed: 56,
    chaseSpeed: 115,
    radius: 40,
    maxFull: 5,
    habit: 'cruiser',
  },

  // ---- 🌊 經典流光海洋生物 ----
  {
    id: 'angelfish',
    name: '神仙魚',
    kind: 'fish',
    slots: 1,
    palette: GLOW_PALETTE.cyan,
    accent: GLOW_PALETTE.magenta,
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
    palette: GLOW_PALETTE.coral,
    accent: GLOW_PALETTE.white,
    layer: [0.56, 0.80],
    speed: 44,
    chaseSpeed: 98,
    radius: 17,
    maxFull: 3,
    habit: 'anemone',
  },
  {
    id: 'puffer',
    name: '微光河豚',
    kind: 'fish',
    slots: 1,
    palette: GLOW_PALETTE.amber,
    accent: GLOW_PALETTE.lime,
    layer: [0.34, 0.72],
    speed: 34,
    chaseSpeed: 76,
    radius: 20,
    maxFull: 4,
    habit: 'puffer',
  },
  {
    id: 'turtle',
    name: '流光海龜',
    kind: 'fish',
    tag: '大型',
    slots: 2,
    palette: GLOW_PALETTE.teal,
    accent: GLOW_PALETTE.lime,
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
    tag: '大型',
    slots: 2,
    palette: GLOW_PALETTE.blue,
    accent: GLOW_PALETTE.cyan,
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
    palette: GLOW_PALETTE.gold,
    accent: GLOW_PALETTE.coral,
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
    palette: GLOW_PALETTE.violet,
    accent: GLOW_PALETTE.gold,
    layer: [0.58, 0.82],
    speed: 30,
    chaseSpeed: 78,
    radius: 22,
    maxFull: 4,
    habit: 'deep',
  },
  {
    id: 'tetras',
    name: '流光燈魚群',
    kind: 'fish',
    slots: 1,
    palette: GLOW_PALETTE.cyan,
    accent: GLOW_PALETTE.coral,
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
    tag: '訪客',
    slots: 1,
    palette: GLOW_PALETTE.magenta,
    accent: GLOW_PALETTE.violet,
    layer: [0.20, 0.65],
    speed: 18,
    chaseSpeed: 28,
    radius: 22,
    maxFull: 2,
    habit: 'jelly',
  },
  {
    id: 'seahorse',
    name: '星光海馬',
    kind: 'visitor',
    tag: '訪客',
    slots: 1,
    palette: GLOW_PALETTE.gold,
    accent: GLOW_PALETTE.teal,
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
    tag: '訪客',
    slots: 1,
    palette: GLOW_PALETTE.coral,
    accent: GLOW_PALETTE.amber,
    layer: [0.85, 0.92],
    speed: 28,
    chaseSpeed: 64,
    radius: 16,
    maxFull: 3,
    habit: 'crab',
  },
];

function resolveRenderSpec(entity, time) {
  const base = entity.spec;
  if (entity.mutation === 'prism') {
    const h1 = (time * 95 + entity.phase * 57) % 360;
    const h2 = (h1 + 125) % 360;
    return {
      ...base,
      palette: { core: `hsl(${h1}, 100%, 70%)`, glow: `hsl(${h1}, 95%, 36%)` },
      accent: { core: `hsl(${h2}, 100%, 72%)`, glow: `hsl(${h2}, 95%, 38%)` },
    };
  }
  if (entity.customPalette || entity.customAccent) {
    return {
      ...base,
      palette: entity.customPalette || base.palette,
      accent: entity.customAccent || base.accent,
    };
  }
  if (entity.mutation === 'volt') {
    return { ...base, accent: GLOW_PALETTE.cyan };
  }
  if (entity.mutation === 'crown') {
    return { ...base, accent: GLOW_PALETTE.gold };
  }
  return base;
}

export function drawCreature(ctx, entity, time) {
  const { x, y, facing, phase, belly, puff, tilt, mutation } = entity;
  const spec = resolveRenderSpec(entity, time);
  const scale = entity.scale ?? 1.0;

  // 變異星塵尾跡（世界座標繪製）
  if (entity.trail && entity.trail.length > 0) {
    const tPal = mutation === 'prism'
      ? spec.palette
      : (mutation === 'volt' ? GLOW_PALETTE.cyan : (mutation === 'crown' ? GLOW_PALETTE.gold : spec.accent));
    for (let i = 0; i < entity.trail.length; i++) {
      const pt = entity.trail[i];
      const a = Math.max(0, pt.life / pt.maxLife) * 0.65;
      glowDot(ctx, tPal, pt.x, pt.y, (1.1 + a * 1.4) * scale, a);
    }
  }

  const wag = Math.sin(time * 7.5 + phase);
  const slowWag = Math.sin(time * 3.4 + phase);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (spec.id !== 'jellyfish' && spec.id !== 'crab' && spec.id !== 'seahorse' && spec.id !== 'cyber_octo') {
    ctx.rotate(tilt || 0);
  }
  if (spec.id !== 'jellyfish' && spec.id !== 'crab' && spec.id !== 'cyber_octo') {
    ctx.scale(facing, 1);
  }

  switch (spec.id) {
    case 'koi':         drawKoi(ctx, spec, wag, belly); break;
    case 'arowana':     drawArowana(ctx, spec, wag, belly); break;
    case 'cyber_octo':  drawCyberOcto(ctx, spec, time, phase); break;
    case 'star_dragon': drawStarDragon(ctx, spec, time, phase); break;
    case 'angelfish':   drawAngelfish(ctx, spec, wag, belly); break;
    case 'clownfish':   drawClownfish(ctx, spec, wag, belly); break;
    case 'puffer':      drawPuffer(ctx, spec, wag, belly, puff); break;
    case 'turtle':      drawTurtle(ctx, spec, slowWag); break;
    case 'shark':       drawShark(ctx, spec, wag, belly); break;
    case 'goldfish':    drawGoldfish(ctx, spec, wag, belly); break;
    case 'angler':      drawAngler(ctx, spec, wag, belly, time, phase); break;
    case 'tetras':      drawTetras(ctx, spec, time, phase); break;
    case 'jellyfish':   drawJellyfish(ctx, spec, time, phase); break;
    case 'seahorse':    drawSeahorse(ctx, spec, slowWag); break;
    case 'crab':        drawCrab(ctx, spec, time, phase, entity.vx); break;
  }

  // ---- 🧬 煉金變異疊加視覺特效 ----
  if (mutation === 'volt') {
    drawVoltAura(ctx, spec.radius, time, phase);
  } else if (mutation === 'crown') {
    drawCrownAura(ctx, spec.radius, time, phase);
  } else if (mutation === 'prism') {
    // 幻彩雙光點環繞
    const a1 = time * 4.2 + phase;
    const r = spec.radius * 0.92;
    glowDot(ctx, spec.palette, Math.cos(a1) * r, Math.sin(a1) * r * 0.65, 1.8, 0.9);
    glowDot(ctx, spec.accent, Math.cos(a1 + Math.PI) * r, Math.sin(a1 + Math.PI) * r * 0.65, 1.8, 0.9);
  }

  if (entity.happyTimer > 0) {
    const a = Math.min(1, entity.happyTimer);
    const lift = (1.1 - entity.happyTimer) * 14;
    glowDot(ctx, GLOW_PALETTE.white, 0, -spec.radius - 8 - lift, 2.0, a * 0.9);
  }

  ctx.restore();
}

function drawVoltAura(ctx, r, time, phase) {
  // 2 道跳躍電弧折線
  const tick = Math.floor(time * 14 + phase * 3);
  for (let k = 0; k < 2; k++) {
    const baseAng = ((tick * 1.9 + k * 3.1) % (Math.PI * 2));
    const x0 = Math.cos(baseAng) * (r * 0.72);
    const y0 = Math.sin(baseAng) * (r * 0.55);
    const x2 = Math.cos(baseAng + 0.95) * (r * 0.95);
    const y2 = Math.sin(baseAng + 0.95) * (r * 0.72);
    const xm = (x0 + x2) * 0.5 + Math.sin(tick * 7 + k) * 6;
    const ym = (y0 + y2) * 0.5 + Math.cos(tick * 5 + k) * 6;
    glowStroke(ctx, GLOW_PALETTE.cyan, (c) => {
      c.moveTo(x0, y0);
      c.lineTo(xm, ym);
      c.lineTo(x2, y2);
    }, 1.05, 0.85);
  }
}

function drawCrownAura(ctx, r, time, phase) {
  const bob = Math.sin(time * 4.5 + phase) * 2.2;
  const cy = -Math.max(15, r * 0.68) - 7 + bob;
  const cx = 6;
  glowStroke(ctx, GLOW_PALETTE.gold, (c) => {
    c.moveTo(cx - 8, cy + 5);
    c.lineTo(cx - 9, cy - 3);
    c.lineTo(cx - 3, cy + 1);
    c.lineTo(cx, cy - 6);
    c.lineTo(cx + 3, cy + 1);
    c.lineTo(cx + 9, cy - 3);
    c.lineTo(cx + 8, cy + 5);
    c.closePath();
  }, 1.25, 0.95);
  glowDot(ctx, GLOW_PALETTE.crimson, cx, cy - 6.5, 1.3, 0.95);
}

// ---------- 🏮 4 種原創東方賽博生物繪製 ----------

function drawKoi(ctx, s, wag, belly) {
  const b = belly * 4.2;
  // 優雅修長錦鯉體態
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(26, 0);
    c.quadraticCurveTo(14, -12, -4, -9);
    c.quadraticCurveTo(-18, -5, -24, 0);
    c.quadraticCurveTo(-17, 7 + b * 0.6, -2, 10 + b);
    c.quadraticCurveTo(14, 11 + b, 26, 0);
  }, 1.75);

  // 飄逸蝴蝶紗尾
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(-23, 0);
    c.quadraticCurveTo(-34, -15 + wag * 5, -42, -10 + wag * 7);
    c.quadraticCurveTo(-34, wag * 4, -41, 11 + wag * 7);
    c.quadraticCurveTo(-33, 14 + wag * 4, -23, 0);
  }, 1.4, 0.92);

  // 招牌紅白錦鯉丹頂＋背斑（流光洋紅／朱紅）
  glowStroke(ctx, s.accent, (c) => {
    c.ellipse(14, -3, 5.5, 3.8, -0.15, 0, Math.PI * 2);
  }, 1.35, 0.95);
  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(2, -9);
    c.quadraticCurveTo(-5, -2, -13, -6);
    c.moveTo(-6, 7 + b * 0.7);
    c.quadraticCurveTo(-12, 2, -17, 4);
  }, 1.45, 0.9);

  // 雙長錦鯉鬚＋流暢胸鰭
  glowStroke(ctx, GLOW_PALETTE.gold, (c) => {
    c.moveTo(25, 2);
    c.quadraticCurveTo(30, 8, 27, 13 + wag * 1.5);
    c.moveTo(24, 3);
    c.quadraticCurveTo(27, 9, 23, 12);
  }, 1.1, 0.85);
  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(9, 7 + b * 0.6);
    c.quadraticCurveTo(4, 18 + wag * 2, -4, 15 + b * 0.4);
  }, 1.2, 0.8);

  glowDot(ctx, GLOW_PALETTE.gold, 19, -2.5, 2.0);
}

function drawArowana(ctx, s, wag, belly) {
  const b = belly * 3.8;
  // 霸氣修長金龍魚身形（翹吻平背）
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(40, -5);
    c.lineTo(18, -9);
    c.lineTo(-24, -8);
    c.lineTo(-34, -2 + wag * 3);
    c.lineTo(-46, -11 + wag * 5);
    c.quadraticCurveTo(-41, wag * 4, -46, 11 + wag * 5);
    c.lineTo(-34, 4 + wag * 3);
    c.quadraticCurveTo(-14, 11 + b, 18, 10 + b);
    c.quadraticCurveTo(33, 8, 40, -5);
  }, 1.85);

  // 招牌後位長背鰭與臀鰭（流光朱紅流光）
  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(-8, -8.5);
    c.quadraticCurveTo(-22, -18 + wag * 2, -33, -7 + wag * 2.5);
    c.moveTo(-6, 9 + b * 0.6);
    c.quadraticCurveTo(-20, 19 + wag * 2, -33, 6 + wag * 2.5);
  }, 1.35, 0.92);

  // 龍魚招牌雙前觸鬚
  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(39, -4);
    c.quadraticCurveTo(47, -9, 49, -3 + wag * 2);
    c.moveTo(38, -2);
    c.quadraticCurveTo(45, -4, 46, 2 + wag * 2);
  }, 1.25, 0.95);

  // 幾何賽博金鱗紋路
  glowStroke(ctx, s.palette, (c) => {
    for (let x = 14; x >= -20; x -= 9) {
      c.moveTo(x, -4);
      c.lineTo(x - 4, 0);
      c.lineTo(x, 4);
    }
  }, 0.95, 0.58);

  // 銳利長胸鰭＋龍眼
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(18, 7 + b * 0.5);
    c.lineTo(2, 22 + wag * 2);
    c.lineTo(8, 9 + b * 0.5);
  }, 1.35);
  glowDot(ctx, GLOW_PALETTE.crimson, 31, -3, 2.2);
}

function drawCyberOcto(ctx, s, time, phase) {
  const pulse = Math.sin(time * 3.4 + phase);
  const rx = 16 - pulse * 1.6;
  const ry = 15 + pulse * 1.8;

  // 圓頂賽博機械章魚頭罩
  glowStroke(ctx, s.palette, (c) => {
    c.ellipse(0, -6, rx, ry, 0, Math.PI * 0.85, Math.PI * 0.15, false);
    c.quadraticCurveTo(0, 6, -rx * 0.88, 1);
  }, 1.8);

  // 頭頂賽博線條天線環
  glowStroke(ctx, s.accent, (c) => {
    c.ellipse(0, -14, rx * 0.52, 4, 0, Math.PI, 0);
  }, 1.15, 0.85);

  // 發光雙眼（機械感測器護目鏡）
  glowCircle(ctx, s.accent, -6, -4, 3.2, 1.3);
  glowCircle(ctx, s.accent, 6, -4, 3.2, 1.3);
  glowDot(ctx, GLOW_PALETTE.white, -6, -4, 1.2);
  glowDot(ctx, GLOW_PALETTE.white, 6, -4, 1.2);

  // 6 條律動流光觸手
  for (let i = 0; i < 6; i++) {
    const ratio = (i / 5) - 0.5;
    const sx = ratio * 22;
    const len = 26 + (1 - Math.abs(ratio)) * 8;
    glowStroke(ctx, i % 2 === 0 ? s.palette : s.accent, (c) => {
      c.moveTo(sx, 4);
      for (let k = 1; k <= 5; k++) {
        const t = k / 5;
        const sway = Math.sin(time * 4.8 + phase + i * 0.9 - t * 3.1) * (8 * t);
        c.lineTo(sx + ratio * 16 * t + sway, 4 + len * t);
      }
    }, 1.3, 0.88);
  }
}

function drawStarDragon(ctx, s, time, phase) {
  // 東方流光水墨海龍：7 節正弦波 S 型蜿蜒身軀
  const segs = 7;
  const pts = [];
  for (let i = 0; i <= segs; i++) {
    const px = 28 - i * 11;
    const py = Math.sin(time * 5.2 + phase - i * 0.72) * (5 + i * 1.15);
    pts.push([px, py]);
  }

  // 主龍脊線（雙條平行流光體）
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(pts[0][0], pts[0][1] - 4.5);
    for (let i = 1; i <= segs; i++) {
      const half = Math.max(1.5, 5.5 - i * 0.55);
      c.lineTo(pts[i][0], pts[i][1] - half);
    }
    for (let i = segs; i >= 0; i--) {
      const half = Math.max(1.5, 5.5 - i * 0.55);
      c.lineTo(pts[i][0], pts[i][1] + half);
    }
    c.closePath();
  }, 1.7);

  // 發光金色背脊火鰭
  glowStroke(ctx, s.accent, (c) => {
    for (let i = 1; i < segs; i++) {
      const [px, py] = pts[i];
      c.moveTo(px + 2, py - 4);
      c.lineTo(px - 3, py - 11);
      c.lineTo(px - 6, py - 4);
    }
  }, 1.15, 0.9);

  // 龍首、龍角與飄逸長龍鬚
  const [hx, hy] = pts[0];
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(hx, hy - 5);
    c.lineTo(hx + 14, hy - 3);
    c.lineTo(hx + 16, hy + 2);
    c.lineTo(hx + 3, hy + 5);
  }, 1.7);

  // 鹿角型流光龍角
  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(hx + 2, hy - 5);
    c.lineTo(hx - 6, hy - 15);
    c.lineTo(hx - 11, hy - 13);
    c.moveTo(hx - 4, hy - 12);
    c.lineTo(hx - 2, hy - 18);
  }, 1.25, 0.95);

  // 雙長龍鬚隨水飄揚
  const wFlow = Math.sin(time * 6 + phase) * 4;
  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(hx + 14, hy + 1);
    c.quadraticCurveTo(hx + 24, hy + 7 + wFlow, hx + 18, hy + 15 + wFlow);
    c.moveTo(hx + 13, hy - 2);
    c.quadraticCurveTo(hx + 22, hy - 8 - wFlow * 0.6, hx + 27, hy - 4);
  }, 1.1, 0.9);

  // 尾端流光火球尾焰
  const [tx, ty] = pts[segs];
  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(tx, ty);
    c.quadraticCurveTo(tx - 9, ty - 7, tx - 16, ty + wFlow * 0.7);
    c.quadraticCurveTo(tx - 9, ty + 7, tx, ty);
  }, 1.3, 0.9);

  glowDot(ctx, GLOW_PALETTE.crimson, hx + 8, hy - 1.5, 2.2);
}

// ---------- 🌊 經典 11 種海洋生物 ----------

function drawAngelfish(ctx, s, wag, belly) {
  const b = belly * 4.5;
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(22, 0);
    c.quadraticCurveTo(8, -14, -6, -34 + wag * 3);
    c.quadraticCurveTo(-8, -12, -18, 0);
    c.quadraticCurveTo(-8, 13 + b, -6, 33 + b * 0.6 - wag * 3);
    c.quadraticCurveTo(8, 14 + b, 22, 0);
  }, 1.7);

  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(-17, 0);
    c.lineTo(-29, -9 + wag * 4);
    c.quadraticCurveTo(-24, 0, -29, 9 + wag * 4);
    c.closePath();
  }, 1.4);

  glowLine(ctx, s.accent, 6, -13, 5, 13 + b * 0.7, 1.3, 0.85);
  glowLine(ctx, s.accent, -4, -20, -5, 20 + b * 0.6, 1.3, 0.85);
  glowDot(ctx, GLOW_PALETTE.white, 13, -2, 2.0);
}

function drawClownfish(ctx, s, wag, belly) {
  const b = belly * 4.2;
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(18, 0);
    c.quadraticCurveTo(10, -11, -4, -10);
    c.quadraticCurveTo(-15, -7, -18, 0);
    c.quadraticCurveTo(-14, 9 + b, -2, 11 + b);
    c.quadraticCurveTo(11, 11 + b, 18, 0);
  }, 1.7);

  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(-17, 0);
    c.quadraticCurveTo(-27, -10 + wag * 3.5, -26, wag * 2.5);
    c.quadraticCurveTo(-27, 10 + wag * 3.5, -17, 0);
  }, 1.4);
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(4, -10);
    c.quadraticCurveTo(-3, -18, -11, -9);
  }, 1.2);

  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(7, -8.5);
    c.quadraticCurveTo(5, 0, 6.5, 9 + b * 0.7);
    c.moveTo(-4, -9.5);
    c.quadraticCurveTo(-6, 0, -4, 10 + b * 0.8);
  }, 1.5, 0.92);

  glowDot(ctx, GLOW_PALETTE.white, 12, -2, 1.9);
}

function drawPuffer(ctx, s, wag, belly, puff) {
  const p = puff || 0;
  const rx = 16 + p * 11 + belly * 2.5;
  const ry = 13 + p * 13 + belly * 4.0;

  glowStroke(ctx, s.palette, (c) => {
    c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  }, 1.8);

  if (p > 0.08) {
    const spikeCount = 12;
    const spikeLen = 4 + p * 8;
    glowStroke(ctx, s.accent, (c) => {
      for (let i = 0; i < spikeCount; i++) {
        const a = (Math.PI * 2 * i) / spikeCount;
        c.moveTo(Math.cos(a) * rx, Math.sin(a) * ry);
        c.lineTo(Math.cos(a) * (rx + spikeLen), Math.sin(a) * (ry + spikeLen));
      }
    }, 1.3, Math.min(1, p * 1.4));
  }

  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(-rx, 0);
    c.lineTo(-rx - 9, -6 + wag * 3);
    c.lineTo(-rx - 9, 6 + wag * 3);
    c.closePath();
  }, 1.3);

  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(-2, 2);
    c.quadraticCurveTo(-9, 6 + wag * 2.5, -5, 10);
  }, 1.1, 0.85);

  glowCircle(ctx, GLOW_PALETTE.white, rx * 0.45, -ry * 0.25, 2.8 + p * 0.8, 1.2);
  glowDot(ctx, GLOW_PALETTE.white, rx * 0.50, -ry * 0.25, 1.1);
  glowLine(ctx, s.accent, rx - 1, 2, rx + 3, 2, 1.4);
}

function drawTurtle(ctx, s, slowWag) {
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(16, 3);
    c.quadraticCurveTo(6, -18, -18, -10);
    c.quadraticCurveTo(-24, -4, -22, 4);
    c.lineTo(16, 3);
  }, 1.8);

  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(-12, -10); c.lineTo(-4, -4); c.lineTo(6, -6);
    c.moveTo(-4, -4); c.lineTo(-5, 3);
    c.moveTo(6, -6); c.lineTo(8, 3);
  }, 1.1, 0.78);

  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(16, -2);
    c.quadraticCurveTo(28, -9, 31, -2);
    c.quadraticCurveTo(30, 5, 16, 4);
  }, 1.5);
  glowDot(ctx, GLOW_PALETTE.white, 26, -3, 1.8);

  const flap = slowWag * 9;
  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(10, 4);
    c.quadraticCurveTo(14, 15 + flap, -4, 18 + flap * 0.7);
    c.quadraticCurveTo(1, 9, 4, 4);
  }, 1.5);
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(-16, 4);
    c.quadraticCurveTo(-22, 12 - flap * 0.5, -28, 9 - flap * 0.4);
  }, 1.3);
}

function drawShark(ctx, s, wag, belly) {
  const b = belly * 4.5;
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(42, 1);
    c.quadraticCurveTo(22, -13, 4, -12);
    c.lineTo(-4, -28);
    c.quadraticCurveTo(-8, -14, -14, -10);
    c.lineTo(-34, -4 + wag * 3);
    c.lineTo(-48, -17 + wag * 6);
    c.quadraticCurveTo(-40, 0 + wag * 4, -45, 14 + wag * 6);
    c.lineTo(-33, 4 + wag * 3);
    c.quadraticCurveTo(-12, 12 + b, 12, 11 + b);
    c.quadraticCurveTo(28, 9, 42, 1);
  }, 1.85);

  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(12, 7 + b * 0.5);
    c.lineTo(-2, 23 + b * 0.4);
    c.lineTo(-6, 9 + b * 0.5);
  }, 1.4);

  glowStroke(ctx, s.accent, (c) => {
    for (let i = 0; i < 3; i++) {
      const gx = 17 - i * 4.5;
      c.moveTo(gx, -3);
      c.lineTo(gx - 1, 5);
    }
  }, 1.1, 0.78);

  glowDot(ctx, GLOW_PALETTE.white, 30, -3, 2.0);
}

function drawGoldfish(ctx, s, wag, belly) {
  const b = belly * 4.5;
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(18, 0);
    c.quadraticCurveTo(8, -13, -8, -10);
    c.quadraticCurveTo(-16, -4, -16, 0);
    c.quadraticCurveTo(-14, 11 + b, 0, 12 + b);
    c.quadraticCurveTo(12, 11 + b, 18, 0);
  }, 1.7);

  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(-16, 0);
    c.quadraticCurveTo(-26, -16 + wag * 5, -36, -12 + wag * 7);
    c.quadraticCurveTo(-28, -2 + wag * 4, -33, 4 + wag * 5);
    c.quadraticCurveTo(-26, 16 + wag * 5, -16, 2);
  }, 1.4, 0.92);

  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(5, -11);
    c.quadraticCurveTo(-4, -21, -12, -9);
  }, 1.2, 0.85);

  glowDot(ctx, GLOW_PALETTE.white, 11, -3, 2.1);
}

function drawAngler(ctx, s, wag, belly, time, phase) {
  const b = belly * 4;
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(18, -4);
    c.quadraticCurveTo(6, -18, -12, -12);
    c.lineTo(-22, 0);
    c.quadraticCurveTo(-14, 15 + b, 4, 15 + b);
    c.quadraticCurveTo(18, 13 + b, 21, 5);
    c.lineTo(13, 2);
    c.lineTo(18, -4);
  }, 1.8);

  glowStroke(ctx, GLOW_PALETTE.white, (c) => {
    c.moveTo(15, 2); c.lineTo(17, -1);
    c.moveTo(18, 4); c.lineTo(20, 1);
  }, 1.0, 0.9);

  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(-22, 0);
    c.lineTo(-31, -8 + wag * 3.5);
    c.lineTo(-31, 8 + wag * 3.5);
    c.closePath();
  }, 1.3);

  const bob = Math.sin(time * 4.5 + phase) * 3;
  const lureX = 29;
  const lureY = -8 + bob;
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(8, -14);
    c.quadraticCurveTo(24, -28, lureX, lureY);
  }, 1.2, 0.85);

  const pulse = 2.6 + Math.sin(time * 8 + phase) * 1.1;
  glowCircle(ctx, s.accent, lureX, lureY, pulse + 2.5, 1.0, 0.55);
  glowDot(ctx, s.accent, lureX, lureY, pulse, 1.0);
  glowDot(ctx, GLOW_PALETTE.white, 10, -6, 2.0);
}

function drawTetras(ctx, s, time, phase) {
  const offsets = [[0, 0], [-16, -11], [-14, 11], [-30, -2]];
  offsets.forEach(([ox, oy], idx) => {
    const w = Math.sin(time * 10 + phase + idx * 1.3) * 2.2;
    const dy = Math.sin(time * 3.2 + idx * 1.7) * 2.5;
    const x = ox;
    const y = oy + dy;
    glowStroke(ctx, s.palette, (c) => {
      c.moveTo(x + 9, y);
      c.quadraticCurveTo(x + 2, y - 4.5, x - 7, y);
      c.lineTo(x - 12, y - 3.5 + w);
      c.moveTo(x - 7, y);
      c.lineTo(x - 12, y + 3.5 + w);
    }, 1.3);
    glowLine(ctx, s.accent, x + 5, y + 2, x - 6, y + 2, 1.2, 0.9);
    glowDot(ctx, GLOW_PALETTE.white, x + 5.5, y - 0.8, 1.1);
  });
}

function drawJellyfish(ctx, s, time, phase) {
  const pulse = Math.sin(time * 3.0 + phase);
  const rx = 18 - pulse * 2.5;
  const ry = 14 + pulse * 2.2;

  glowStroke(ctx, s.palette, (c) => {
    c.ellipse(0, 0, rx, ry, 0, Math.PI, 0);
    c.quadraticCurveTo(rx * 0.5, 4, 0, 1);
    c.quadraticCurveTo(-rx * 0.5, 4, -rx, 0);
  }, 1.7);

  glowStroke(ctx, s.accent, (c) => {
    c.ellipse(0, -2, rx * 0.55, ry * 0.5, 0, Math.PI, 0);
  }, 1.1, 0.7);

  for (let i = -2; i <= 2; i++) {
    const sx = i * (rx * 0.34);
    const len = 28 + (2 - Math.abs(i)) * 7;
    glowStroke(ctx, i % 2 === 0 ? s.palette : s.accent, (c) => {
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
  glowStroke(ctx, s.palette, (c) => {
    c.moveTo(11, -13);
    c.lineTo(4, -14);
    c.quadraticCurveTo(1, -20, -4, -16);
    c.quadraticCurveTo(-8, -10, -4, -4);
    c.quadraticCurveTo(7, 4, 0, 14);
    c.quadraticCurveTo(-5, 22, 2, 26);
    c.quadraticCurveTo(7, 25, 5, 20);
  }, 1.65);

  glowStroke(ctx, s.accent, (c) => {
    c.moveTo(-5, -2);
    c.quadraticCurveTo(-13 + slowWag * 2.5, 2, -6, 7);
  }, 1.2, 0.9);

  glowDot(ctx, GLOW_PALETTE.white, 2, -14, 1.7);
}

function drawCrab(ctx, s, time, phase, vx) {
  const walk = Math.abs(vx || 0) > 2 ? Math.sin(time * 16 + phase) : Math.sin(time * 2.5 + phase) * 0.25;
  const pinch = Math.sin(time * 4.5 + phase) * 2.5;

  glowStroke(ctx, s.palette, (c) => {
    c.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
  }, 1.7);

  for (const dir of [-1, 1]) {
    glowStroke(ctx, s.accent, (c) => {
      c.moveTo(dir * 10, -5);
      c.lineTo(dir * 16, -13 + pinch * dir * 0.4);
      c.lineTo(dir * 12, -19);
      c.moveTo(dir * 16, -13 + pinch * dir * 0.4);
      c.lineTo(dir * 20, -18);
    }, 1.45);
  }

  for (const dir of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const lift = ((k + (dir > 0 ? 1 : 0)) % 2 === 0 ? walk : -walk) * 3.5;
      const bx = dir * (9 + k * 2.5);
      const by = 3 + k * 2;
      glowStroke(ctx, s.palette, (c) => {
        c.moveTo(bx, by);
        c.lineTo(bx + dir * 7, by + 5 + lift);
        c.lineTo(bx + dir * 10, by + 10 + lift);
      }, 1.15, 0.85);
    }
  }

  glowLine(ctx, s.accent, -5, -8, -6, -13, 1.2);
  glowLine(ctx, s.accent, 5, -8, 6, -13, 1.2);
  glowDot(ctx, GLOW_PALETTE.white, -6, -14, 1.6);
  glowDot(ctx, GLOW_PALETTE.white, 6, -14, 1.6);
}
