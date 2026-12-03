// 跨裝置極簡通訊協議 + 房間碼管理
// 與 AnonymXXX/m5-aquarium 的 3-byte BLE 封包相容，並支援 GitHub Pages P2P 房間配對

export const MSG_TYPE = {
  FEED: 'feed',         // 手機 -> 魚缸：倒出飼料 { count, angleDeg, foodType }
  TAP: 'tap',           // 手機 -> 魚缸：敲擊玻璃 { xNorm, yNorm, strength }
  LURE: 'lure',         // 手機 -> 魚缸：霓虹逗魚光點 { active, xNorm, yNorm }
  EATEN: 'eaten',       // 魚缸 -> 手機：魚吃到飼料 { species, foodType, totalEaten }
  SPOOK: 'spook',       // 魚缸 -> 手機：河豚膨脹或章魚噴墨 { species }
  MUTATE: 'mutate',     // 魚缸 -> 手機：魚喝下煉金藥水變異 { species, mutation, label }
  BIRTH: 'birth',       // 魚缸 -> 手機：兩條變異魚誕生混色魚苗 { species, mutation }
  PRESENCE: 'presence', // 雙端同步連線狀態
};

const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function sanitizeRoomCode(raw) {
  if (!raw) return '';
  return String(raw).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

export function generateRoomCode(len = 4) {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
  }
  return out;
}

export function getOrCreateRoomCode(role) {
  const url = new URL(window.location.href);
  let room = sanitizeRoomCode(url.searchParams.get('room'));

  if (!room && role === 'tank') {
    // 優先沿用同分頁 sessionStorage，重新整理也能維持同一房間
    try {
      room = sanitizeRoomCode(sessionStorage.getItem('neon-aquarium-room'));
    } catch {}
    if (!room) room = generateRoomCode(4);
    try {
      sessionStorage.setItem('neon-aquarium-room', room);
    } catch {}
    url.searchParams.set('room', room);
    try {
      window.history.replaceState({}, '', url.toString());
    } catch {}
  }

  return room;
}

export function tankPeerId(room) {
  return `neon-aqua-v1-tank-${sanitizeRoomCode(room).toLowerCase()}`;
}

/**
 * 編碼成與 m5-aquarium 相容的 3-byte BLE 封包：[0x01, count, int8(angleDeg)]
 * 方便未來直接移植到 M5Stack CoreS3 / ESP32 NimBLE。
 */
export function encodeBleFeedPacket(count, angleDeg) {
  const clampedCount = Math.max(0, Math.min(255, Math.round(count)));
  const clampedAngle = Math.max(-90, Math.min(90, Math.round(angleDeg)));
  const buf = new Uint8Array(3);
  buf[0] = 0x01;
  buf[1] = clampedCount;
  buf[2] = clampedAngle & 0xff;
  return buf;
}

/**
 * 依據傾斜角度（-90° ~ +90°）計算飼料入水水平位置（0.0 ~ 1.0）
 * 對應原專案公式：160 + sin(angle) * 110
 */
export function angleToDropXNorm(angleDeg) {
  const rad = (Math.max(-85, Math.min(85, angleDeg)) * Math.PI) / 180;
  return Math.max(0.08, Math.min(0.92, 0.5 + Math.sin(rad) * 0.36));
}
