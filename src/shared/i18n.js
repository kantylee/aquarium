// 中英文雙語切換引擎（Aquarium）— 支援自動翻譯動態 DOM、3D 罐標籤與跨 iframe 即時同步

const STORAGE_KEY = 'pet-ecosystem-lang';
const origTextMap = new WeakMap();
const origAttrMap = new WeakMap();
const appliedTextMap = new WeakMap();

const EXACT_MAP = {
  '互動魚缸 Aquarium': 'Interactive Aquarium',
  '3D 流光魚食罐 · 3D Food Jar': '3D Food Jar · Aquarium',
  '寬屏全景缸': 'Widescreen',
  '迷你畫框 (4:3)': 'Mini Frame (4:3)',
  '分光稜鏡鏡像': 'Holo Mirror',
  '初始化中…': 'Connecting…',
  '單機模式（點水面即可餵食）': 'Solo Mode (Click water to feed)',
  'Cloudflare 房間就緒 · 掃碼即連': 'CF Room Ready · Scan QR',
  'P2P 房間就緒 · 掃碼即連': 'P2P Room Ready · Scan QR',
  '區網待命 · 掃碼即連': 'LAN Standby · Scan QR',
  '3D 內嵌罐已連線': 'Inline 3D Jar Connected',
  '🧪 內嵌 3D 瓶': '🧪 3D Jar',
  '📱 手機掃碼': '📱 Phone QR',
  '🐟 魚種選擇': '🐟 Species',
  '🏮 港風賽博': '🏮 HK Cyber',
  '🌊 經典深海': '🌊 Deep Sea',
  '✨ 黃金魚糧': '✨ Gold Pellets',
  '🫧 敲玻璃': '🫧 Tap Glass',
  '🔇 音效：關': '🔇 Sound: Off',
  '🔊 音效：開': '🔊 Sound: On',
  '60 FPS · 準備就緒': '60 FPS · Ready',
  '左鍵點水面撒飼料 · 右鍵 / Shift 敲缸': 'Click water to feed · Right-click / Shift to tap glass',
  '🐟 自訂魚缸生物（最多 14 隻）': '🐟 Customize Species (Max 14)',
  '🔄 自動輪班：開': '🔄 Auto Rotate: On',
  '🔄 自動輪班：關': '🔄 Auto Rotate: Off',
  '🎲 隨機換缸': '🎲 Randomize',
  '🏮 港風龍門': '🏮 Dragon Gate',
  '🐡 河豚派對': '🐡 Puffer Party',
  '🦈 深海巨獸': '🦈 Deep Giants',
  '✨ 全明星': '✨ All-Stars',
  '🧪 3D 魚食罐（拖曳或拉滑桿傾倒）': '🧪 3D Food Jar (Drag or slide to pour)',
  '用手機掃描 QR Code（或把連結傳給朋友），就能多支手機一起歪斜倒魚食進這缸！': 'Scan the QR code on your phone (or share the link) so multiple phones can tilt & feed this tank together!',
  '📋 複製手機連結': '📋 Copy Phone Link',
  '🎲 換新房號': '🎲 New Room',
  '切換連線模式': 'Switch Mode',
  '切換 HTTPS（開陀螺儀）': 'Switch HTTPS (Gyro)',
  '切換 HTTP（免憑證）': 'Switch HTTP (No Cert)',
  '載入中…': 'Loading…',
  '🧭 啟用陀螺儀': '🧭 Enable Gyro',
  '🧭 陀螺儀運作中': '🧭 Gyro Active',
  '輸入魚缸 4 碼房號': 'Enter 4-char Room Code',
  '連線': 'Join',
  '開魚缸 →': 'Open Tank →',
  '點一下敲魚缸玻璃': 'Tap the Aquarium Glass',
  '河豚會被嚇到鼓成流光刺球！': 'Puffers will puff up into spiky glowing balls!',
  '✨ 在此處滑動手指': '✨ Slide your finger here',
  '魚群會追著你的流光光球游！': 'The fish will chase your glowing light orb!',
  '歪斜手機或左右拖曳罐子即可倒魚食（立起自動補滿）': 'Tilt phone or drag jar to pour food (upright to refill)',
  '◀ 左倒': '◀ Left',
  '右倒 ▶': 'Right ▶',
  '🟡 魚糧': '🟡 Pellets',
  '🟢 藍藻': '🟢 Algae',
  '⚡ 電弧液': '⚡ Volt',
  '👑 龍王液': '👑 Crown',
  '🌈 幻彩液': '🌈 Prism',
  '🧪 魚食罐': '🧪 Food Jar',
  '✨ 逗魚光點': '✨ Lure Light',
  '連線中…': 'Connecting…',
  '歪斜或拖曳即可倒食': 'Tilt or drag to pour',
  '拖曳或拉滑桿傾倒': 'Drag or slide to pour',
  '歪手機把魚食倒進去': 'Tilt phone to pour food',
  '歪斜或拖曳測試物理': 'Tilt or drag to test physics',
  '○ 尚未配對房號': '○ No Room Paired',
  '請在上方輸入 4 碼房號': 'Enter 4-char room code above',
  '○ 離線試玩': '○ Offline Demo',
  '請確認電腦已打開魚缸': 'Make sure the tank is open on PC',
  '請確認電腦已開啟同房號魚缸': 'Ensure PC tank uses same room code',
  '黃金魚糧': 'Gold Pellets',
  '發光藍藻': 'Glow Algae',
  '電弧藥水': 'Volt Elixir',
  '龍王金液': 'Crown Elixir',
  '幻彩超頻液': 'Prism Elixir',
  '魚食': 'Pellets',
  '藍藻': 'Algae',
  '電弧液': 'Volt',
  '龍王液': 'Crown',
  '幻彩液': 'Prism',
  '小丑魚': 'Clownfish',
  '神仙魚': 'Angelfish',
  '流光燈魚群': 'Glow Tetra',
  '流光金魚': 'Glow Goldfish',
  '流光錦鯉': 'Glow Koi',
  '發光水母': 'Glow Jellyfish',
  '微光河豚': 'Pufferfish',
  '星光海馬': 'Seahorse',
  '流光海龜': 'Sea Turtle',
  '深海燈籠魚': 'Anglerfish',
  '沙地螃蟹': 'Sand Crab',
  '賽博金龍魚': 'Cyber Arowana',
  '賽博鯊魚': 'Cyber Shark',
  '機械電子章魚': 'Mecha Octopus',
  '流光水墨海龍': 'Ink Sea Dragon',
  '星辰龍王魚': 'Star Dragonfish',
  '原創·傳說': 'Legend',
  '原創·大型': 'Giant',
  '原創': 'Original',
  '大型': 'Large',
  '訪客': 'Visitor',
  '關閉': 'Close',
  '點擊複製手機餵食連結': 'Click to copy phone link',
  '飼料存量': 'Food level',
  '傾斜角度': 'Tilt angle',
  '開啟時魚群會定時輪班進出；關閉時鎖定你挑選的陣容': 'Auto-rotate fish when On; lock lineup when Off',
  'Cloudflare Workers 全球即時連線': 'Cloudflare Workers Live Relay',
  'GitHub Pages 零伺服器 P2P 模式': 'GitHub Pages Static P2P',
  '本機區網 HTTPS': 'Local LAN HTTPS',
  '本機區網 HTTP': 'Local LAN HTTP',
  '：正式 HTTPS（iPhone / Android 免設定直接用陀螺儀），任何網路的朋友都能掃碼一起餵這缸！': ': Trusted HTTPS (instant gyro on iPhone & Android) — friends on any network can scan and feed together!',
  '：正式 HTTPS（iPhone / Android 免憑證警告直接用陀螺儀），不同 Wi-Fi 的朋友也能掃碼一起餵這缸！': ': Trusted HTTPS (instant gyro on iPhone & Android) — friends on different networks can scan and feed together!',
  '：確保手機與電腦連同一 Wi-Fi；首次開啟點「進階 → 繼續前往」即可用陀螺儀。': ': Connect phone & PC to same Wi-Fi; tap Advanced → Proceed on first open to enable gyro.',
  '：免憑證確認，支援手指拖曳傾斜倒食。': ': No cert prompt; supports touch-drag pouring.',
};

const PHRASE_RULES = [
  [/^房號\s+(.+)$/, 'Room $1'],
  [/^📱 掃碼連線 · 房號\s*/, '📱 Scan QR · Room '],
  [/^● 已連線\s+房號\s+(.+)$/, '● Connected Room $1'],
  [/^● 已連線\s+(.+)$/, '● Connected $1'],
  [/^○ 尋找\s+房號\s+(.+)…$/, '○ Finding Room $1…'],
  [/^○ 連線房號\s+(.+)…$/, '○ Joining Room $1…'],
  [/手機魚食罐已連線 ×(\d+) \((.+)\)/, 'Phone Jar Connected ×$1 ($2)'],
  [/CF 全球即時/, 'CF Live'],
  [/區網/, 'LAN'],
  [/生物 (\d+) · 變異 (\d+) · 飼料 (\d+) · 進食 (\d+)/, 'Fish $1 · Evolved $2 · Food $3 · Eaten $4'],
  [/已切換飼料：/, 'Food: '],
  [/已切換煉金藥水：/, 'Elixir: '],
  [/（魚吃了會變異！）/, ' (triggers evolution!)'],
  [/已套用預設：/, 'Preset: '],
  [/已切換到新房間：/, 'Switched to room: '],
  [/已複製手機連結！/, 'Phone link copied!'],
  [/已複製房號 (\S+) 手機連結！/, 'Room $1 link copied!'],
  [/放入一隻/, 'Added '],
  [/請一隻(.+)游出/, 'Removed $1'],
  [/進化成【(.+)】！/, ' evolved into [$1]!'],
  [/變異魚融合誕生了【(.+)】！/, 'Hybrid fry born: [$1]!'],
  [/誕生混色變異魚苗：/, 'Hybrid fry born: '],
  [/電弧超頻/, 'Volt Surge'],
  [/龍王金冠/, 'Dragon Crown'],
  [/幻彩超頻/, 'Prism Shift'],
  [/嚇到鼓起來了！/, ' puffed up!'],
  [/噴出星光墨雲了！/, ' sprayed glowing ink!'],
  [/噴出星光墨雲！/, ' sprayed ink!'],
  [/咚！敲了一下魚缸玻璃/, 'Tap! Knocked on the glass'],
  [/已切換：港風賽博龍門水景/, 'Theme: HK Cyber Dragon Gate'],
  [/已切換：經典純淨深海/, 'Theme: Classic Deep Sea'],
  [/已隨機換上一批新海洋生物！/, 'Randomized tank species!'],
  [/全明星大集合（14 隻上限）/, 'All-Stars Lineup (14 Max)'],
  [/港風龍門原創陣容/, 'HK Dragon Gate Lineup'],
  [/陀螺儀已連線 · 歪斜手機即可倒魚食/, 'Gyro ready · Tilt phone to pour food'],
  [/未授權感測器，仍可用手指拖曳罐子傾倒/, 'Sensor denied · Drag jar to pour'],
  [/此裝置無傾斜感測器，已使用觸控拖曳傾倒/, 'No gyro sensor · Drag jar to pour'],
  [/目前為 HTTP，請用 HTTPS 開啟陀螺儀或直接拖曳罐子/, 'HTTP mode · Drag jar or use HTTPS for gyro'],
  [/Cloudflare Workers 全球即時連線/, 'Cloudflare Workers Live Relay'],
  [/GitHub Pages 零伺服器 P2P 模式/, 'GitHub Pages Static P2P'],
  [/本機區網 HTTPS/, 'Local LAN HTTPS'],
  [/本機區網 HTTP/, 'Local LAN HTTP'],
  [/黃金魚糧/g, 'Gold Pellets'],
  [/發光藍藻/g, 'Glow Algae'],
  [/電弧藥水/g, 'Volt Elixir'],
  [/龍王金液/g, 'Crown Elixir'],
  [/幻彩超頻液/g, 'Prism Elixir'],
  [/小丑魚/g, 'Clownfish'],
  [/神仙魚/g, 'Angelfish'],
  [/流光燈魚群/g, 'Glow Tetra'],
  [/流光金魚/g, 'Glow Goldfish'],
  [/流光錦鯉/g, 'Glow Koi'],
  [/發光水母/g, 'Glow Jellyfish'],
  [/微光河豚/g, 'Pufferfish'],
  [/星光海馬/g, 'Seahorse'],
  [/流光海龜/g, 'Sea Turtle'],
  [/深海燈籠魚/g, 'Anglerfish'],
  [/沙地螃蟹/g, 'Sand Crab'],
  [/賽博金龍魚/g, 'Cyber Arowana'],
  [/賽博鯊魚/g, 'Cyber Shark'],
  [/機械電子章魚/g, 'Mecha Octopus'],
  [/流光水墨海龍/g, 'Ink Sea Dragon'],
  [/星辰龍王魚/g, 'Star Dragonfish'],
  [/小苗/g, ' Fry'],
];

let currentLang = detectInitialLang();
let isApplying = false;
let observer = null;

function detectInitialLang() {
  try {
    const p = new URLSearchParams(window.location.search).get('lang');
    if (p === 'en' || p === 'zh') {
      localStorage.setItem(STORAGE_KEY, p);
      return p;
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {}
  return 'zh';
}

export function getLang() {
  return currentLang;
}

export function translateText(raw) {
  if (currentLang === 'zh' || !raw) return raw;
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  if (EXACT_MAP[trimmed]) return raw.replace(trimmed, EXACT_MAP[trimmed]);
  let out = raw;
  for (const [re, rep] of PHRASE_RULES) {
    out = out.replace(re, rep);
  }
  return out;
}

function isInsideSkipped(node) {
  let el = node.nodeType === 1 ? node : node.parentElement;
  while (el) {
    if (el.dataset?.noI18n === '1' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return true;
    el = el.parentElement;
  }
  return false;
}

function applyNode(node) {
  if (isInsideSkipped(node)) return;
  if (node.nodeType === 3) {
    const val = node.nodeValue;
    if (!val || !val.trim()) return;
    if (!origTextMap.has(node)) origTextMap.set(node, val);
    const base = origTextMap.get(node);
    const target = currentLang === 'en' ? translateText(base) : base;
    if (node.nodeValue !== target) {
      node.nodeValue = target;
      appliedTextMap.set(node, target);
    }
  } else if (node.nodeType === 1) {
    for (const attr of ['placeholder', 'title']) {
      if (node.hasAttribute(attr)) {
        let store = origAttrMap.get(node);
        if (!store) { store = {}; origAttrMap.set(node, store); }
        if (!(attr in store)) store[attr] = node.getAttribute(attr);
        const base = store[attr];
        const target = currentLang === 'en' ? translateText(base) : base;
        if (node.getAttribute(attr) !== target) node.setAttribute(attr, target);
      }
    }
    for (const child of node.childNodes) applyNode(child);
  }
}

let origDocTitle = '';
function applyAll() {
  isApplying = true;
  try {
    if (!origDocTitle) origDocTitle = document.title;
    document.title = currentLang === 'en' ? translateText(origDocTitle) : origDocTitle;
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-Hant';
    if (document.body) applyNode(document.body);
    const btn = document.getElementById('btn-lang');
    if (btn) btn.textContent = currentLang === 'zh' ? '🌐 EN' : '🌐 中文';
  } finally {
    // 清除本次翻譯自己觸發的 Mutation 記錄，避免異步回呼覆寫原本的中文快取！
    if (observer) observer.takeRecords();
    isApplying = false;
  }
}

export function setLang(lang, broadcast = true) {
  const next = lang === 'en' ? 'en' : 'zh';
  currentLang = next;
  try { localStorage.setItem(STORAGE_KEY, next); } catch {}
  applyAll();
  window.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: next } }));
  if (broadcast) {
    document.querySelectorAll('iframe').forEach((f) => {
      try { f.contentWindow?.postMessage({ type: 'set-lang', lang: next }, '*'); } catch {}
    });
  }
}

export function toggleLang() {
  setLang(currentLang === 'zh' ? 'en' : 'zh');
}

export function initI18n() {
  const btn = document.getElementById('btn-lang');
  if (btn) {
    btn.dataset.noI18n = '1';
    btn.addEventListener('click', () => toggleLang());
  }

  applyAll();

  if (!observer && document.body) {
    observer = new MutationObserver((mutations) => {
      if (isApplying) return;
      isApplying = true;
      try {
        for (const m of mutations) {
          if (m.type === 'characterData') {
            if (!isInsideSkipped(m.target)) {
              const cur = m.target.nodeValue;
              // 忽略由本模組寫入的翻譯字串，只在應用程式寫入新中文時更新原文快取
              if (appliedTextMap.get(m.target) === cur) continue;
              origTextMap.set(m.target, cur);
              if (currentLang === 'en') applyNode(m.target);
            }
          } else if (m.type === 'childList') {
            for (const n of m.addedNodes) {
              if (!isInsideSkipped(n)) {
                if (n.nodeType === 3) {
                  if (appliedTextMap.get(n) !== n.nodeValue) origTextMap.set(n, n.nodeValue);
                }
                if (currentLang === 'en') applyNode(n);
              }
            }
          }
        }
      } finally {
        observer.takeRecords();
        isApplying = false;
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.addEventListener('message', (ev) => {
    if (ev.data?.type === 'set-lang' && (ev.data.lang === 'en' || ev.data.lang === 'zh')) {
      if (ev.data.lang !== currentLang) setLang(ev.data.lang, false);
    }
  });

  window.addEventListener('storage', (ev) => {
    if (ev.key === STORAGE_KEY && (ev.newValue === 'en' || ev.newValue === 'zh')) {
      if (ev.newValue !== currentLang) setLang(ev.newValue, false);
    }
  });
}
