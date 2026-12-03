// 霓虹魚缸與 3D 魚食罐共用設定檔
// 仿照 m5-aquarium 的「外層暗光暈 + 內層亮核心」雙層霓虹配色思路

export const NEON_PALETTE = {
  cyan:    { core: '#5efcff', glow: '#0b7e99' },
  magenta: { core: '#ff58d6', glow: '#8f1370' },
  amber:   { core: '#ffd15c', glow: '#995b08' },
  lime:    { core: '#72ff8d', glow: '#147d32' },
  coral:   { core: '#ff6b6b', glow: '#8f1d28' },
  violet:  { core: '#b678ff', glow: '#4e2099' },
  blue:    { core: '#59a6ff', glow: '#114499' },
  gold:    { core: '#ffe97d', glow: '#99750a' },
  teal:    { core: '#3dffcf', glow: '#0c7864' },
  white:   { core: '#e9fbff', glow: '#4c8899' },
};

export const FOOD_TYPES = {
  pellet: {
    id: 'pellet',
    name: '黃金魚糧',
    shortName: '魚食',
    core: '#ffd866',
    glow: '#a85f06',
    hex: 0xffd15c,
    emissive: 0xff9500,
    sinkSpeed: 28,
    radius: 3.1,
    attractiveness: 1.0,
    lifetime: [11, 16],
  },
  algae: {
    id: 'algae',
    name: '發光藍藻',
    shortName: '藍藻',
    core: '#6bffb8',
    glow: '#0a7d52',
    hex: 0x54ffad,
    emissive: 0x00d97e,
    sinkSpeed: 19,
    radius: 3.5,
    attractiveness: 1.25,
    lifetime: [13, 18],
  },
  shrimp: {
    id: 'shrimp',
    name: '霓虹豐年蝦',
    shortName: '豐年蝦',
    core: '#ff6bd6',
    glow: '#961274',
    hex: 0xff62d4,
    emissive: 0xff1db8,
    sinkSpeed: 23,
    radius: 3.8,
    attractiveness: 1.65,
    lifetime: [10, 15],
  },
};

export const FOOD_TYPE_ORDER = ['pellet', 'algae', 'shrimp'];

export const TANK_CONFIG = {
  // 邏輯參考尺寸（類似 M5Stack CoreS3 的 320x240 比例 4:3，但支援高解析縮放）
  refWidth: 640,
  refHeight: 480,
  waterSurfaceY: 46,
  sandBaseY: 432,
  maxSlots: 7, // 大魚佔 2 個名額，小魚佔 1 個名額，保持畫面通透不雜亂
  maxFood: 64,
  m5Width: 320,
  m5Height: 240,
};

export const JAR_CONFIG = {
  // 2D 顆粒物理參數（對齊 m5-aquarium 傾倒約 8 秒倒空、立起自動裝至 2/3）
  particleCount: 140,
  pourStartDeg: 28,     // 傾斜超過幾度開始開蓋倒出
  pourFullDeg: 95,      // 傾倒最快的角度
  maxPourPerSec: 22,    // 瓶口限流上限（粒/秒）
  refillDeg: 18,        // 直立小於此角度時自動補滿
  refillRate: 36,       // 自動補滿速度（粒/秒）
  sendIntervalMs: 90,   // 批次送出節流間隔
};
