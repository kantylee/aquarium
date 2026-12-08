# 互動魚缸 Aquarium

在瀏覽器裡養一缸會發光的海洋生物。電腦開大畫面當魚缸，手機掃 QR Code 就會變成 3D 魚食罐，歪一下手機就能把飼料倒進水裡；不想拿手機的話，電腦側邊也內嵌了一個 3D 罐可以直接試玩。

- 線上試玩：https://aquarium.kantylee.workers.dev/
- 手機魚食罐：https://aquarium.kantylee.workers.dev/jar
- 備用入口（GitHub Pages）：https://kantylee.github.io/aquarium/

## 裡面有什麼好玩的

- **16 種發光海洋生物**：除了神仙魚、小丑魚、海龜、水母和沙底撿漏的螃蟹，還有敲玻璃會鼓成刺球的河豚、會噴星光墨雲的電子章魚、大白鯊與深海燈籠魚，都可以自由切換陣容。
- **物理互動水草與海葵**：水草和海葵觸手會對水流起反應，魚游過去、用逗魚光點掃過或敲玻璃時，草叢會被推開再慢慢彈回來。
- **跨屏 3D 魚食罐與雙向回饋**：手機可以倒 3 種飼料／藥水（吃了會變異進化，兩隻變異魚還會融合出寶寶）、敲玻璃嚇魚、或當成觸控板用光點逗魚；魚吃到飼料時手機會震動提醒。
- **雙主題與顯示模式**：可在港風賽博水底牌坊與經典深海之間切換，另外附帶 4:3 迷你畫框與 40mm 分光稜鏡鏡像模式。

## 怎麼跑起來

打開上面任一個連結就能直接玩，支援中／英文即時切換。同一套程式碼也同時相容 Cloudflare Workers（Durable Objects WebSocket）與 GitHub Pages（WebRTC P2P）。

想在本機改程式的話：

```bash
python3 server.py
```

然後打開 `http://localhost:8080` 即可。

## 同系列生態缸

**魚缸 Aquarium** · [爬蟲 Terrarium](https://github.com/kantylee/terrarium) · [鳥舍 Aviary](https://github.com/kantylee/aviary) · [甲蟲 Beetle](https://github.com/kantylee/beetle) · [蝴蝶 Butterfly](https://github.com/kantylee/butterfly)
