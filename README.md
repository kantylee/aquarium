# 霓虹魚缸 Neon Aquarium（跨屏互動網頁版）

靈感源自 [AnonymXXX/m5-aquarium](https://github.com/AnonymXXX/m5-aquarium)，一套程式碼同時支援 **Cloudflare Workers + Durable Objects（全球低延遲 WebSocket 房間）**、**GitHub Pages（純靜態零後端 P2P）** 以及 **本機 Python 3 離線測試**！

- **⚡ Cloudflare Workers 正式版（推薦，不懼防火牆）**：https://neon-aquarium.kantylee.workers.dev/
- **🌐 GitHub Pages 純靜態 P2P 版**：https://kantylee.github.io/neon-aquarium/
- **📱 直接開啟手機 3D 魚食罐**：https://neon-aquarium.kantylee.workers.dev/jar

- **iPhone & Android 正式 HTTPS 陀螺儀**：直接擁有受信任 HTTPS 憑證，手機掃碼就能歪斜傾倒 3D 魚食（免裝 App、免自簽憑證警告）
- **獨立房間碼＋多人同樂**：打開魚缸自動分配 4 碼房號（例如 `?room=K7M2`），朋友各自開網頁互不干擾；把手機連結丟進群組還能**多支手機同時狂倒魚食進同一缸**！
- **單機也能馬上玩**：內建「側邊內嵌 3D 魚食罐」抽屜，打開頁面 3 秒內就能試玩

---

## 一、部署分享給朋友（兩種方式，同一份程式皆可直接上線）

### 方式 A：GitHub Pages（純靜態、最簡單、永久免費）

1. 在 GitHub 建立一個公開 Repository（例如 `neon-aquarium`）
2. 在本機專案目錄執行：
   ```bash
   cd /Users/kantylee/Documents/Github/neon-aquarium
   git remote add origin https://github.com/<你的帳號>/neon-aquarium.git
   git push -u origin main
   ```
3. 到 GitHub Repo 頁面 → **Settings** → **Pages** → Source 選 **Deploy from a branch** → Branch 選 **`main`**、資料夾選 **`/ (root)`** → 點 **Save**
4. 約 1 分鐘後即可打開 `https://<你的帳號>.github.io/neon-aquarium/`！
   - 網頁會自動啟用 **WebRTC P2P (`PeerJS`)**，電腦開魚缸、手機掃 QR Code 就能直接跨網路連線（不同 Wi-Fi 也能玩）。

### 方式 B：Cloudflare Workers + Durable Objects（最穩、不懼防火牆、零閒置費用）

已內建 [wrangler.jsonc](wrangler.jsonc) 與使用 **WebSocket Hibernation API** 的 [worker/index.js](worker/index.js)（每間魚缸房間對應獨立 Durable Object，免費方案即可運行）：

1. 在本機安裝或使用 `npx wrangler`（或到 Cloudflare Dashboard → **Workers & Pages** → **Create** → 直接連結你的 GitHub Repo！）
   - **推薦（連 Node.js 都免裝）**：把這個 Repo 推到 GitHub 後，直接到 Cloudflare Dashboard → **Workers & Pages** → **Create application** → **Import a repository** → 選 `neon-aquarium`，Cloudflare 會自動讀取 `wrangler.jsonc` 幫你部署！
   - 或有 Node.js 時終端機一行部署：
     ```bash
     npx wrangler deploy
     ```
2. 部署後打開 `https://neon-aquarium.<你的子網域>.workers.dev`，前端會自動偵測 `/api/cf-info` 並切換到 **Cloudflare 全球 WebSocket 房間中轉**，就算朋友在公司/校園嚴格防火牆下也能秒連！

### 方式 C：本機開發測試（免網路、Python 3 內建即可）

```bash
cd /Users/kantylee/Documents/Github/neon-aquarium
python3 server.py
```

電腦打開 `http://localhost:8080` 即可開始改程式測試。

---

## 二、特色玩法

- **11 種霓虹線稿海洋生物輪班登場**：神仙魚、小丑魚（守海葵）、霓虹河豚（敲玻璃會鼓成刺球！）、海龜（浮上水面換氣）、賽博鯊魚、流光金魚、深海燈籠魚、霓虹燈魚群、發光水母、海馬、沙地螃蟹（沙底撿漏）
- **3 種魚缸視角**：`寬屏霓虹缸`、`M5 CoreS3 (320×240)` 擬真機身框、`分光稜鏡鏡像`（配 40mm 分光稜鏡做偽全息）
- **手機端 3 種互動道具 ＋ 雙向回饋**：
  - `🧪 魚食罐`：3 種飼料（黃金魚糧 / 發光藍藻 / 霓虹豐年蝦），傾斜開蓋限流傾倒、立起自動補滿
  - `🫧 敲玻璃`：在魚缸產生聲波震盪，嚇得河豚膨脹
  - `✨ 逗魚光點`：手機變觸控板，魚群追著霓虹光球游
  - **雙向回饋**：魚吃到飼料時，手機會震動並在瓶身全息標籤跳出即時提示！

---

## 三、檔案結構

```
neon-aquarium/
├── index.html                  # 電腦魚缸主畫面（GitHub Pages & Workers 首頁）
├── jar.html                    # 手機 3D 魚食罐頁
├── styles/
│   ├── tank.css
│   └── jar.css
├── src/
│   ├── shared/
│   │   ├── config.js           # 霓虹配色、飼料參數、物理常數
│   │   ├── protocol.js         # 房間碼 + 跨裝置協議（含 3-byte BLE 對照）
│   │   ├── link.js             # 三環境自適應連線（Cloudflare WS / GitHub P2P / 本地 SSE）
│   │   └── qrcode.js           # 純 JS QR Code 產生器
│   ├── tank/                   # 霓虹魚缸引擎（線稿、場景、11 種生物、生態 AI、音效）
│   └── jar/                    # 3D 魚食罐（2D 顆粒物理、Three.js 玻璃罐、陀螺儀）
├── worker/
│   └── index.js                # Cloudflare Worker + Durable Object WebSocket 房間中轉
├── wrangler.jsonc              # Cloudflare Workers 部署設定
├── .assetsignore               # 排除非前端檔案，避免上傳成靜態資產
└── server.py                   # 本機開發用 Python 3 雙協議伺服器
```
