// 手機 3D 魚食罐主控制器
// 支援房間碼配對（掃 QR 自動帶入或手動輸入 4 碼）、Cloudflare WS / GitHub Pages P2P / 內嵌模式

import { FOOD_TYPES, JAR_CONFIG } from '../shared/config.js';
import { initI18n } from '../shared/i18n.js';
import { JarAudioEngine } from '../shared/jar-audio.js';
import { AquariumLink } from '../shared/link.js';
import { MSG_TYPE, getOrCreateRoomCode, sanitizeRoomCode } from '../shared/protocol.js';
import { JarPhysics } from './jar-physics.js';
import { JarScene } from './jar-scene.js';
import { TiltInput } from './tilt-input.js';

const stageEl = document.getElementById('jar-stage');
const sensorBtn = document.getElementById('btn-sensor');
const sensorHint = document.getElementById('sensor-hint');
const fillBar = document.getElementById('fill-bar');
const angleReadout = document.getElementById('angle-readout');
const foodButtons = document.querySelectorAll('[data-food]');
const toolButtons = document.querySelectorAll('[data-tool]');
const lurePad = document.getElementById('lure-pad');
const lureDot = document.getElementById('lure-dot');
const tapOverlay = document.getElementById('tap-overlay');
const tapBtn = document.getElementById('btn-big-tap');
const feedbackPill = document.getElementById('feedback-pill');
const tiltSlider = document.getElementById('tilt-slider');
const roomJoinBar = document.getElementById('room-join-bar');
const roomInput = document.getElementById('room-input');
const btnJoinRoom = document.getElementById('btn-join-room');

const params = new URLSearchParams(window.location.search);
const isEmbedded = params.get('embedded') === '1';
if (isEmbedded) document.body.classList.add('embedded');

let roomCode = getOrCreateRoomCode('jar');
if (!isEmbedded && !roomCode) {
  roomJoinBar.classList.add('visible');
}

const link = new AquariumLink('jar', { room: roomCode, embedded: isEmbedded });
const physics = new JarPhysics();
const scene = new JarScene(stageEl);

const jarAudio = new JarAudioEngine({
  enabled: !isEmbedded,
  defaultThrottleMs: 80,
  recipes: {
    tap: {
      throttleMs: 45,
      layers: [
        { type: 'tone', wave: 'sine', freq: 1180, freqEnd: 740, duration: 0.085, gain: 0.11, attack: 0.003, jitter: 0.05 },
        { type: 'tone', wave: 'triangle', freq: 340, freqEnd: 220, duration: 0.06, gain: 0.06, attack: 0.003 },
      ],
    },
    lure: (s) => ({
      throttleMs: 80,
      layers: [
        { type: 'tone', wave: 'sine', freq: 580 + (s.xNorm ?? 0.5) * 420, freqEnd: 740 + (1 - (s.yNorm ?? 0.5)) * 280, duration: 0.06, gain: 0.05, attack: 0.006 },
      ],
    }),
    spook: {
      throttleMs: 80,
      layers: [
        { type: 'tone', wave: 'sine', freq: 260, freqEnd: 520, duration: 0.14, gain: 0.11, attack: 0.008 },
        { type: 'noise', filter: 'bandpass', freq: 1100, q: 1.5, duration: 0.11, gain: 0.06 },
      ],
    },
    mutate: {
      throttleMs: 80,
      layers: [
        { type: 'tone', wave: 'triangle', freq: 523.25, freqEnd: 783.99, duration: 0.12, gain: 0.085, attack: 0.006 },
        { type: 'tone', wave: 'sine', freq: 1046.5, freqEnd: 1318.5, duration: 0.18, delay: 0.06, gain: 0.08, attack: 0.008 },
      ],
    },
  },
});
jarAudio.bindToggleButton(document.getElementById('btn-jar-sound'));

let currentFoodId = 'pellet';
let currentTool = 'jar';
let pendingPourCount = 0;
let lastSendTime = 0;
let feedbackTimer = null;
let eatenTotal = 0;

// 手動輸入房號連線（供直接打開 jar.html 的朋友使用）
function joinEnteredRoom() {
  const code = sanitizeRoomCode(roomInput.value);
  if (!code) return;
  roomCode = code;
  roomJoinBar.classList.remove('visible');
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('room', code);
    window.history.replaceState({}, '', url.toString());
  } catch {}
  link.setRoom(code);
  scene.setLabelInfo(`○ 連線房號 ${code}…`, '請確認電腦已打開魚缸');
}

btnJoinRoom.addEventListener('click', joinEnteredRoom);
roomInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') joinEnteredRoom();
});

const tiltInput = new TiltInput((msg) => {
  sensorHint.textContent = msg;
});
tiltInput.attachDragElement(stageEl);

tiltSlider.addEventListener('input', () => {
  tiltInput.isDragging = true;
  tiltInput.setManualAngle(Number(tiltSlider.value));
});
tiltSlider.addEventListener('change', () => {
  tiltInput.isDragging = false;
  tiltSlider.value = '0';
});

sensorBtn.addEventListener('click', async () => {
  const ok = await tiltInput.enableSensor();
  if (ok) {
    sensorBtn.textContent = '🧭 陀螺儀運作中';
    sensorBtn.classList.add('active');
  }
});

// 非 iOS 且已處於 HTTPS 環境時，自動嘗試監聽感測器
if (!isEmbedded && window.isSecureContext && !tiltInput.needsIosPermission) {
  tiltInput.enableSensor().then((ok) => {
    if (ok) {
      sensorBtn.textContent = '🧭 陀螺儀運作中';
      sensorBtn.classList.add('active');
    }
  });
}

foodButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.food;
    if (!FOOD_TYPES[id]) return;
    currentFoodId = id;
    foodButtons.forEach((b) => b.classList.toggle('active', b.dataset.food === id));
    scene.setFoodType(FOOD_TYPES[id]);
    physics.resetFull();
    jarAudio.play('uiTap');
  });
});

function setTool(tool) {
  currentTool = tool;
  toolButtons.forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
  lurePad.classList.toggle('active', tool === 'lure');
  tapOverlay.classList.toggle('active', tool === 'tap');
  jarAudio.play('uiTap');
  if (tool !== 'lure') {
    link.send(MSG_TYPE.LURE, { active: false }, 'tank');
  }
}
toolButtons.forEach((btn) => btn.addEventListener('click', () => setTool(btn.dataset.tool)));

tapBtn.addEventListener('pointerdown', () => {
  const xNorm = 0.25 + Math.random() * 0.5;
  const yNorm = 0.30 + Math.random() * 0.4;
  link.send(MSG_TYPE.TAP, { xNorm, yNorm, strength: 1.0 }, 'tank');
  tapBtn.classList.add('pulse');
  setTimeout(() => tapBtn.classList.remove('pulse'), 180);
  if (navigator.vibrate) navigator.vibrate(25);
  jarAudio.play('tap');
  showFeedback('🫧 咚！敲了一下魚缸玻璃');
});

let lureActive = false;
let lastLureSent = 0;
function updateLureFromEvent(ev) {
  const rect = lurePad.getBoundingClientRect();
  const nx = Math.max(0.05, Math.min(0.95, (ev.clientX - rect.left) / rect.width));
  const ny = Math.max(0.12, Math.min(0.88, (ev.clientY - rect.top) / rect.height));
  lureDot.style.left = `${nx * 100}%`;
  lureDot.style.top = `${ny * 100}%`;
  lureDot.style.opacity = '1';

  const now = performance.now();
  if (now - lastLureSent > 35) {
    lastLureSent = now;
    link.send(MSG_TYPE.LURE, { active: true, xNorm: nx, yNorm: ny }, 'tank');
    jarAudio.play('lure', { xNorm: nx, yNorm: ny });
  }
}

lurePad.addEventListener('pointerdown', (ev) => {
  lureActive = true;
  lurePad.setPointerCapture?.(ev.pointerId);
  updateLureFromEvent(ev);
});
lurePad.addEventListener('pointermove', (ev) => {
  if (lureActive) updateLureFromEvent(ev);
});
const endLure = () => {
  if (!lureActive) return;
  lureActive = false;
  lureDot.style.opacity = '0';
  link.send(MSG_TYPE.LURE, { active: false }, 'tank');
};
lurePad.addEventListener('pointerup', endLure);
lurePad.addEventListener('pointercancel', endLure);

function showFeedback(text) {
  feedbackPill.textContent = text;
  feedbackPill.classList.add('show');
  scene.setLabelInfo(null, text);
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => feedbackPill.classList.remove('show'), 1800);
}

link.on(MSG_TYPE.EATEN, (data) => {
  eatenTotal++;
  if (navigator.vibrate) navigator.vibrate(14);
  jarAudio.play('eat');
  showFeedback(`🐟 ${data.species || '魚'}吃到了！(${eatenTotal})`);
});

link.on(MSG_TYPE.SPOOK, (data) => {
  if (navigator.vibrate) navigator.vibrate([30, 35, 30]);
  jarAudio.play('spook');
  const verb = data.species === '機械電子章魚' ? '噴出星光墨雲！' : '嚇到鼓起來了！';
  showFeedback(`🫧 ${data.species || '河豚'}${verb}`);
});

link.on(MSG_TYPE.MUTATE, (data) => {
  if (navigator.vibrate) navigator.vibrate([22, 30, 45]);
  jarAudio.play('mutate');
  showFeedback(`🧬 ${data.species || '魚'}進化：${data.label || '變異'}！`);
});

link.on(MSG_TYPE.BIRTH, (data) => {
  if (navigator.vibrate) navigator.vibrate([25, 30, 25, 30, 50]);
  jarAudio.play('celebrate');
  showFeedback(`✨ 誕生混色變異魚苗：${data.species || '小魚'}！`);
});

link.on('presence', (p) => {
  const tag = p.room ? `房號 ${p.room}` : '魚缸';
  if (p.hasRemotePeer) {
    scene.setLabelInfo(`● 已連線 ${tag}`, isEmbedded ? '拖曳或拉滑桿傾倒' : '歪手機把魚食倒進去');
  } else if (p.room && (p.wsConnected || p.p2pState === 'connecting' || p.p2pReady)) {
    scene.setLabelInfo(`○ 尋找 ${tag}…`, '請確認電腦已開啟同房號魚缸');
  } else if (!p.room && !isEmbedded) {
    scene.setLabelInfo('○ 尚未配對房號', '請在上方輸入 4 碼房號');
  } else {
    scene.setLabelInfo('○ 離線試玩', '歪斜或拖曳測試物理');
  }
});

let lastFrame = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const timeSec = now / 1000;

  const tiltDeg = currentTool === 'jar' ? tiltInput.update(dt) : 0;
  const poured = physics.step(dt, tiltDeg);

  if (poured > 0) {
    pendingPourCount += poured;
    jarAudio.play('pour', {
      tiltDeg,
      fillRatio: physics.fillRatio,
      pitchScale: FOOD_TYPES[currentFoodId]?.isPotion ? 1.25 : 1.0,
    });
  }

  if (pendingPourCount > 0 && now - lastSendTime >= JAR_CONFIG.sendIntervalMs) {
    const batch = pendingPourCount;
    pendingPourCount = 0;
    lastSendTime = now;
    link.send(
      MSG_TYPE.FEED,
      {
        count: batch,
        angleDeg: Math.round(tiltDeg),
        foodType: currentFoodId,
      },
      'tank'
    );
  }

  fillBar.style.width = `${Math.round(physics.fillRatio * 100)}%`;
  angleReadout.textContent = `${Math.round(tiltDeg)}°`;

  scene.render(physics, tiltDeg, timeSec);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

initI18n();
