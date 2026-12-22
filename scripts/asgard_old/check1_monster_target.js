// 實驗一：一鍵監聽「選中怪物」的狀態變動（免手動分兩步）
// 把「物件、陣列（如 monsters）」與「時間/Buff 倒數」全部過濾掉

(() => {
  const getPrimitives = (obj, prefix = "", out = {}) => {
    for (const [k, v] of Object.entries(obj || {})) {
      if (['time', 'paintedAt', 'paintCount', 'x', 'y', 'actionAt', 'nextRecoverySeconds', 'remainingMs'].includes(k)) continue;
      if (v === null || typeof v !== 'object') out[prefix + k] = v;
      else if (!Array.isArray(v) && prefix.split('.').length < 3) getPrimitives(v, prefix + k + ".", out);
    }
    return out;
  };

  let prev = getPrimitives(window.tw212World.snapshot());
  console.log("【乾淨版選怪監聽已啟動】現在請點選一隻怪物...");

  const timer = setInterval(() => {
    const curr = getPrimitives(window.tw212World.snapshot());
    for (const k of new Set([...Object.keys(prev), ...Object.keys(curr)])) {
      if (prev[k] !== curr[k]) console.log(`★ 選怪變動 [${k}]:`, prev[k], " ➔ ", curr[k]);
    }
    prev = curr;
  }, 300);

  setTimeout(() => { clearInterval(timer); console.log("【選怪監聽已結束】"); }, 15000);
})();


// 【人物目前狀態與座標】
(() => {
  const snap = window.tw212World.snapshot();
  // 根據你的玩家 ID (snap.id) 從 players 陣列中精準鎖定自己，若無則取第 0 筆
  const me = snap.state.players.find(p => p.id === snap.id) || snap.state.players[0];
  const cam = snap.render.camera;

  console.log("【人物目前狀態與座標】:", { id: me.id, name: me.name, x: me.x, y: me.y, hp: me.hp });

  const nearestMobs = snap.state.monsters
    .filter(m => (m.hp === undefined || m.hp > 0) && !m.dead)
    .map(m => ({
      name: m.name,
      id: m.id,
      mobX: Math.round(m.x),
      mobY: Math.round(m.y),
      // 以人物座標 (me.x, me.y) 計算實際距離
      dist: Math.round(Math.hypot(m.x - me.x, m.y - me.y)),
      // 換算成畫布上的螢幕點擊座標
      screenX: Math.round(m.x - cam.x),
      screenY: Math.round(m.y - cam.y)
    }))
    .sort((a, b) => a.dist - b.dist);

  console.table(nearestMobs.slice(0, 5));
})();

// 切到 tw212-world-phone.html 的 Console 貼上這行指令，
// 就能立刻確認 v4 監聽器與先前存下的捕捉紀錄是否都還在
console.log({ eventHandler: !!window._presenceEventHandler, observer: !!window._presenceObserver, logCount: (window._captchaLogs || []).length });
console.table((window._captchaLogs || []).map(({ time, ans, codes }) => ({ time, ans, codes: codes.join(', ') })));
({ href: location.href, hasHandler: !!window._presenceEventHandler, hasObserver: !!window._presenceObserver, logs: window._captchaLogs })

// • eventHandler: true 且 observer: true：代表雙通道 v4 監聽器仍正常待命，不用重貼。
// • 若其中任一項顯示 false：代表頁面曾經重載過，把上一版的 v4 監聽器整段重新貼上即可。


// 更精簡的「人物座標＋最近怪物計算」程式碼
// 有了 state.self，找最近怪物的程式碼可以精簡到極致
(() => {
  const snap = window.tw212World.snapshot();
  const me = snap.state.self;
  const cam = snap.render.camera;

  const nearestMobs = snap.state.monsters
    .filter(m => !m.dead && (m.hp === undefined || m.hp > 0))
    .map(m => ({
      name: m.name,
      id: m.id,
      dist: Math.round(Math.hypot(m.x - me.x, m.y - me.y)),
      screenX: Math.round(m.x - cam.x),
      screenY: Math.round(m.y - cam.y - 25) // 往上偏移 25px 瞄準怪物身體中央
    }))
    .sort((a, b) => a.dist - b.dist);

  console.log(`【小喵喵】座標:(${Math.round(me.x)}, ${Math.round(me.y)}) HP:${me.hp}/${me.maxHp}`);
  console.table(nearestMobs.slice(0, 5));
})();



// 展開 state 找出怪物陣列，並搜尋 Presence
console.log({ state: window.tw212World.snapshot().state, camera: window.tw212World.snapshot().render.camera });


// 測試「網頁端自動點擊最近怪物」（隨時可測）
(() => {
  const canvas = document.getElementById('scene');
  const rect = canvas.getBoundingClientRect();
  const snap = window.tw212World.snapshot();
  const me = snap.state.self;
  const cam = snap.render.camera;

  // 找出距離小喵喵最近的一隻活怪
  const target = snap.state.monsters
    .filter(m => !m.dead && (m.hp === undefined || m.hp > 0))
    .map(m => ({
      name: m.name,
      dist: Math.hypot(m.x - me.x, m.y - me.y),
      canvasX: m.x - cam.x,
      canvasY: m.y - cam.y - 25
    }))
    .filter(m => m.canvasX > 50 && m.canvasX < 1230 && m.canvasY > 50 && m.canvasY < 670)
    .sort((a, b) => a.dist - b.dist)[0];

  if (!target) return console.log("畫面內目前沒有怪物");

  // 換算成瀏覽器視窗實際 Client 座標並發送觸控點擊
  const clientX = rect.left + target.canvasX * (rect.width / canvas.width);
  const clientY = rect.top + target.canvasY * (rect.height / canvas.height);

  ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(type => {
    canvas.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, view: window,
      clientX, clientY, pointerId: 1, pointerType: 'touch', isPrimary: true
    }));
  });

  console.log(`已點擊最近怪物【${target.name}】 距離:${Math.round(target.dist)} 座標:(${Math.round(target.canvasX)}, ${Math.round(target.canvasY)})`);
})();


// 第一步：在「未選中任何怪物」時記錄基準狀態
// 在畫面上沒有選中任何怪物（右上角或目標頭像框為空）時，貼上並執行這行指令
window._beforeSnap = JSON.parse(JSON.stringify(window.tw212World.snapshot()));
console.log("【步驟1完成】已記錄未選怪狀態，現在請在模擬器裡手動點選一隻怪物！");

// 第二步：手動點選一隻怪物後，執行差異比對
// 在模擬器畫面裡用滑鼠點選一隻野外怪物（讓怪物腳下出現選取光圈或顯示血條後），回到 Console 貼上並執行這段比對程式
(() => {
  const before = window._beforeSnap;
  const after = JSON.parse(JSON.stringify(window.tw212World.snapshot()));
  if (!before) return console.log("請先執行步驟1");

  // 1. 比對最外層與 state.self 變動的欄位
  const diffObj = (o1, o2, prefix = "") => {
    const keys = new Set([...Object.keys(o1 || {}), ...Object.keys(o2 || {})]);
    keys.forEach(k => {
      if (['time', 'paintedAt', 'paintCount', 'camera', 'x', 'y', 'actionAt'].includes(k)) return;
      const v1 = JSON.stringify(o1?.[k]);
      const v2 = JSON.stringify(o2?.[k]);
      if (v1 !== v2) console.log(`變動欄位 [${prefix}${k}]:`, o1?.[k], " ➔ ", o2?.[k]);
    });
  };

  console.log("=== 頂層快照變動 ===");
  diffObj(before, after, "snap.");
  console.log("=== state 頂層變動 ===");
  diffObj(before.state, after.state, "state.");
  console.log("=== state.self 變動 ===");
  diffObj(before.state.self, after.state.self, "self.");

  // 2. 比對哪一隻怪物的內部屬性發生變化
  after.state.monsters.forEach((mAfter, idx) => {
    const mBefore = before.state.monsters[idx];
    if (JSON.stringify(mBefore) !== JSON.stringify(mAfter)) {
      console.log(`=== 怪物 [${mAfter.name} / ${mAfter.id}] 屬性變動 ===`);
      diffObj(mBefore, mAfter, "monster.");
    }
  });
})();

// 已經抓到了！從你剛才的監聽結果中，我們已經精準鎖定選怪的核心欄位了：
// • 選中目標欄位：render.player.targetId
// • 未選怪時：null
// • 選中怪物時：變成該怪物的 ID（例如 "1007-mob-78"）
// 這代表我們完全不需要靠圖片辨識去確認「現在有沒有選到怪」，
// 只要讀取 window.tw212World.snapshot().render.player.targetId，
// 就能 100% 知道目前是否正在鎖定目標、以及鎖定的是哪一隻怪。


// 查看傳送點模組與 state 裡的所有陣列
// 印出 Tw212NativePortals1102 與 state 頂層的所有屬性（看看傳送點座標放在哪裡）
console.log({ portalsMod: window.Tw212NativePortals1102, stateKeys: Object.keys(window.tw212World.snapshot().state) });

// 「選怪、自動攻擊、傳送點保護區」底層邏輯全部看穿了！
// 從搜尋結果的 phone-new301-client.js 以及遊戲畫面提示文字「請離開傳點保護區再攻擊」，我們已經掌握了所有核心機制：

// 1. 選怪與攻擊的核心指令（phone-new301-client.js 第 738–798 行）

// 看搜尋結果裡的這幾行明文程式碼：
// • 選怪指令（第 741、795、1357 行）：
// send('target', { targetId: monster.id })
// （連模擬滑鼠點擊座標都不用！只要發送這條指令就能直接選中指定 ID 的怪物！）
// • 普攻／自動攻擊指令（第 738、798 行）：
// send('basic', { approach: true })
// （發送這個指令後，角色會自動走過去並持續普通攻擊已選中的 targetId，直到怪物死亡！）
// • 額外過濾條件（第 712、740 行）：
// 遊戲本身判斷有效怪物的條件是 !m.dead && !m.returning（returning 代表怪物脫離仇恨正在跑回出生點，打不到也不該選）。



// 1. 立即測試：單次直接鎖定最近怪物並發動攻擊（Console 貼上即測）
// 這段測試指令完全不影響你背景掛著的在場驗證監聽器，它會找出離「人物」最近的
// 一隻活怪（過濾掉死亡與脫戰跑回家的怪，且限制在 450 像素內避免跑太遠），
// 直接發送 target 鎖定並發送 basic 開始自動普攻：

(() => {
  const snap = window.tw212World.snapshot();
  const me = snap.state.self;

  // 篩選條件：活著、未脫戰回原點、距離角色 450 像素以內（可自行加上 && m.name === "長矛摩斯" 指定怪名）
  const target = snap.state.monsters
    .filter(m => !m.dead && !m.returning && (m.hp === undefined || m.hp > 0))
    .map(m => ({ ...m, dist: Math.hypot(m.x - me.x, m.y - me.y) }))
    .filter(m => m.dist <= 450)
    .sort((a, b) => a.dist - b.dist)[0];

  if (!target) return console.log("450 像素範圍內目前沒有可攻擊的怪物");

  // 1. 直接發送鎖定目標封包
  window.tw212World.send('target', { targetId: target.id });
  // 2. 直接發送自動靠近並普攻封包
  window.tw212World.send('basic', { approach: true });

  console.log(`已直接封包鎖定並攻擊：【${target.name}】(${target.id})，距離：${Math.round(target.dist)}`);
})();



// 2. 補充兩個進階控制細節（避開安全區 ＋ 掛機範圍限制）

// 測試完單次鎖怪開打後，如果要做成穩定的連續自動打怪，
// 只要加上這兩個條件就能完美避開你前面提到的限制：
// • 設定「掛機錨點 (anchorX, anchorY)」：啟動打怪前先記下當下位置 const anchor = { x: me.x, y: me.y }，
// 只鎖定距離錨點 350 像素內的怪物，這樣角色打完怪永遠不會越跑越遠誤闖傳送點保護區。
// • 監聽「傳點保護區」警告自動回走：如果角色不小心站到傳送點附近並觸發系統提示"請離開傳點保護區再攻擊"，
// 只要在 snap.state.events 偵測到該通知，就直接發送移動封包（或點擊畫面中心偏離傳送點的方向）走幾步即可。


// 原對話在做的事情，是WEB GAME，百里大大的神領舊台服私服，雷電模擬器中用chrome開啟遊玩，由PC本機利用 inspect 與 devtools進行資料查看並已達到以下事項：
// 1 約30~60分鐘左上角有數字驗證，已用七段法能自動判斷、輸入及送出。
// 2 確認找到地圖所有相關訊息，有指令並製作自動點怪測試程式，只做微測試未完善。
// 3 其它對話是過程中debug與pc的adb連線模擬器除錯(模擬器未開本地連接造成)
// 4 最後進行到，製作js+ps1+bat檔，不用開啟devtools來執行驗證自動化程式，未測試。

// 附上目前有的程式碼，副檔名換成txt，避免你內部自動轉換或執行程式碼，造成程式碼分析時缺失。


// 「在當下的地圖中找出最靠近特定的怪，顯示與自己位置對應方向(ps:用12點鐘方式)。」
// 「選怪的方法由目前能找出的怪物列表進行整理成怪物選單，如1 2 3 4，讓人選擇目標」
// 「顯示出怪的基本訊息，像是名子，hp」
// 「怪的資料不知有沒有物品資料，也有可能是隨機的不是在怪身上」


// 四條隨手記對照現有資料的狀況

// • 用 12 點鐘方向顯示特定怪物的位置：現有快照已經有自己座標（state.self.x、state.self.y）與怪物座標（m.x、m.y），算出差值 dx = m.x - me.x、dy = m.y - me.y 後，就可以換算成角度並對應到 1～12 點鐘方向（需注意網頁畫布的 y 軸通常是往下變大，所以正上方 12 點鐘是 dy < 0）。
// • 把怪物列表整理成 1 2 3 4 編號選單讓人挑：前面現有的測試段都是 .sort(...)[0] 直接抓最近的第 1 隻，改成編號選單就是把排序後的清單保留下來，印出編號後再讓使用者輸入編號取出對應的怪物物件與 m.id。
// • 顯示怪的基本訊息（名字、hp）：前面程式碼已經確認怪物物件有 m.name 與 m.hp（不過前面過濾條件有寫 m.hp === undefined || m.hp > 0，代表部分怪物資料可能不一定帶有 hp 欄位，或需要另外檢查有沒有 maxHp）。
// • 確認怪物物件裡有沒有掉落物品資料：前面貼的片段只讀過 id、name、x、y、hp、dead、returning，還沒印過整隻怪物物件的所有欄位名稱，所以用 Object.keys(snap.state.monsters[0] || {}) 看一眼就能確定掉落物是不是放在怪物身上，還是根本不在前端快照裡（由伺服器在擊殺時隨機決定）。

// 對應這四條需求的 Console 檢視與選單範例：

(() => {
  const snap = window.tw212World.snapshot();
  const me = snap.state.self;
  const mobs = snap.state.monsters || [];

  // 1. 先看怪物物件本身有哪些欄位，確認有沒有掉落物相關屬性
  console.log("單隻怪物所有欄位:", mobs[0] ? Object.keys(mobs[0]) : "目前地圖無怪物");

  // 2. 把座標差 (dx, dy) 換算成 12 點鐘方向（畫布 y 向下為正，所以 -dy 才是正上方 12 點）
  const toClock = (dx, dy) => {
    const deg = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
    return (Math.round(deg / 30) % 12) || 12;
  };

  // 可改成指定怪名，留空 "" 代表列出全部活怪
  const targetName = "";

  const menu = mobs
    .filter(m => !m.dead && !m.returning && (!targetName || m.name === targetName))
    .map(m => ({
      name: m.name,
      id: m.id,
      hp: m.hp ?? "無欄位",
      dist: Math.round(Math.hypot(m.x - me.x, m.y - me.y)),
      clock: `${toClock(m.x - me.x, m.y - me.y)} 點鐘`
    }))
    .sort((a, b) => a.dist - b.dist)
    .map((item, idx) => ({ 編號: idx + 1, ...item }));

  window._mobMenu = menu;
  console.table(menu);
})();


// ======================二階段AI請教對話=============================


// 瀏覽器 Console 內建的 prompt() 就能直接跳出輸入框讓你填 1～n，再依你挑的怪名篩出該種類的所有怪物並排序顯示。
// 因為你剛剛看到 0～99 共 100 筆是「地圖上每一隻怪」，直接列會太長；先用 new Set(...) 把重複的怪名合併去重，選單通常只會剩下幾種怪名，選起來會乾淨很多。
// Console 兩段式互動查詢（先選怪名，再列該怪清單）
(() => {
  const snap = window.tw212World.snapshot();
  const me = snap.state.self;
  const aliveMobs = (snap.state.monsters || []).filter(m => !m.dead && !m.returning);

  // 1. 依怪名去重，並統計每種怪目前活著的數量
  const counts = new Map();
  for (const m of aliveMobs) {
    counts.set(m.name, (counts.get(m.name) || 0) + 1);
  }
  const names = [...counts.keys()];
  if (names.length === 0) return console.log("目前地圖上沒有活著的怪物");

  // 2. 組成「1. 怪名 (數量)」文字清單，印在 Console 同時放進 prompt 視窗
  const menuText = names
    .map((name, i) => `${i + 1}. ${name} (${counts.get(name)}隻)`)
    .join("\n");

  console.log("=== 請選擇怪物種類 ===\n" + menuText);
  const raw = prompt(`請輸入要查看的怪名編號 (1 ~ ${names.length})：\n\n${menuText}`);
  if (raw === null) return console.log("已取消選擇");

  const choice = Number(raw.trim());
  if (!Number.isInteger(choice) || choice < 1 || choice > names.length) {
    return console.log(`輸入無效：「${raw}」，請輸入 1 到 ${names.length} 之間的整數`);
  }

  // 3. 取出選中的怪名，算出距離與 12 點鐘方向後由近到遠列出
  const pickedName = names[choice - 1];
  const toClock = (dx, dy) => {
    const deg = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
    return (Math.round(deg / 30) % 12) || 12;
  };

  const result = aliveMobs
    .filter(m => m.name === pickedName)
    .map(m => ({
      name: m.name,
      id: m.id,
      level: m.level,
      hp: `${m.hp}/${m.maxHp}`,
      dist: Math.round(Math.hypot(m.x - me.x, m.y - me.y)),
      clock: `${toClock(m.x - me.x, m.y - me.y)} 點鐘`
    }))
    .sort((a, b) => a.dist - b.dist)
    .map((item, idx) => ({ 編號: idx + 1, ...item }));

  window._pickedMobs = result;
  console.log(`=== 已選擇【${pickedName}】，共 ${result.length} 隻（由近到遠）===`);
  console.table(result);
})();


// 模擬器內建的 WebView 不會顯示 prompt() 彈窗（會直接回傳 null 或被略過），而 Console 的 > 是 JavaScript 指令輸入列，單打 2 只會印出數字 2 本身，不會回傳給上一支已結束的程式。
// 截圖裡已經成功把 100 隻怪整理成 3 種（1. 刺蝟波特 (34隻)、2. 波特將軍 (33隻)、3. 波特騎士 (33隻)）；改成在 window 上掛一個 pick(編號) 函式，之後在 > 後面打 pick(2) 按 Enter 就會立刻篩出結果，而且每次呼叫都會重抓當下最新快照（距離與血量都是即時的）。

// 免彈窗版：先貼一次建立清單，之後直接打 pick(編號)
(() => {
  const getAlive = () =>
    (window.tw212World.snapshot().state.monsters || []).filter(m => !m.dead && !m.returning);

  const counts = new Map();
  for (const m of getAlive()) {
    counts.set(m.name, (counts.get(m.name) || 0) + 1);
  }
  const names = [...counts.keys()];
  if (names.length === 0) return console.log("目前地圖上沒有活著的怪物");

  const toClock = (dx, dy) => {
    const deg = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
    return (Math.round(deg / 30) % 12) || 12;
  };

  window._mobNames = names;
  window.pick = (choice) => {
    const idx = Number(choice);
    if (!Number.isInteger(idx) || idx < 1 || idx > names.length) {
      return console.log(`請輸入 1 到 ${names.length} 之間的整數，例如：pick(2)`);
    }
    const snap = window.tw212World.snapshot();
    const me = snap.state.self;
    const pickedName = names[idx - 1];

    const result = (snap.state.monsters || [])
      .filter(m => !m.dead && !m.returning && m.name === pickedName)
      .map(m => ({
        name: m.name,
        id: m.id,
        level: m.level,
        hp: `${m.hp}/${m.maxHp}`,
        dist: Math.round(Math.hypot(m.x - me.x, m.y - me.y)),
        clock: `${toClock(m.x - me.x, m.y - me.y)} 點鐘`
      }))
      .sort((a, b) => a.dist - b.dist)
      .map((item, i) => ({ 編號: i + 1, ...item }));

    window._pickedMobs = result;
    console.log(`=== 已選擇【${pickedName}】，共 ${result.length} 隻（由近到遠）===`);
    console.table(result);
  };

  console.log(
    "=== 請選擇怪物種類（在下方輸入 pick(編號) 後按 Enter）===\n" +
    names.map((name, i) => `  ${i + 1}. ${name} (${counts.get(name)}隻)`).join("\n")
  );
})();


// 包一層 window.tw212World.send（攔截記錄而不改動原本行為），在你用滑鼠點怪追擊的 8 秒內，就能直接看到遊戲前端實際送出了哪些指令名稱、參數內容與間隔毫秒數。
// 拿到這份實測紀錄後，就能確定點怪追擊到底是「固定間隔重送 basic」、「先送 move 再送 basic」，還是有帶其他額外參數，不用再用猜的。

// 步驟 1：啟動 8 秒 send 紀錄器（只觀察、不影響遊戲）
// 貼進 Console 按 Enter，它會記錄這 8 秒內前端送出的每一筆指令與間隔時間，時間到會自動把原本的 window.tw212World.send 還原：
(() => {
  const world = window.tw212World;
  const origSend = world._origSend || world.send.bind(world);
  world._origSend = origSend;

  let lastAt = performance.now();
  const logs = [];

  world.send = (type, payload, ...rest) => {
    const now = performance.now();
    const deltaMs = Math.round(now - lastAt);
    lastAt = now;
    logs.push({ deltaMs, type, payload });
    console.log(`+${deltaMs}ms`, type, payload);
    return origSend(type, payload, ...rest);
  };

  console.log("【send 監聽已啟動 8 秒】現在請在遊戲裡用滑鼠點一隻較遠的怪讓它追擊...");

  setTimeout(() => {
    world.send = origSend;
    window._sendLogs = logs;
    console.log("【send 監聽已結束並還原】共攔截", logs.length, "筆");
    console.table(logs.map((x, i) => ({
      序號: i + 1,
      間隔ms: x.deltaMs,
      指令: x.type,
      參數: JSON.stringify(x.payload)
    })));
  }, 8000);
})();


// 新增一個 hopSwitchDist（預設 250px），並在每 250ms 的輪詢中檢查人物與當前跳板怪的即時距離 curMobDist <= hopSwitchDist，一靠近就直接呼叫 finishCurrent 送出 release + stop 並切換到下一個跳板，不用等打死怪。
// • 即時距離判定：用當下 curMob.x, curMob.y 與 curMe.x, curMe.y 計算 curMobDist，即使怪物走動也能準確觸發換跳。
// • 最後一跳保留抵達邏輯：先判斷終點 curRemain <= arriveDist，再判斷單跳 curMobDist <= hopSwitchDist，一進終點範圍就能直接收尾。
// 用怪尋路
(() => {
  if (window._chaseTimer) {
    clearInterval(window._chaseTimer);
    window._chaseTimer = null;
  }
  if (window._nextTimer) {
    clearTimeout(window._nextTimer);
    window._nextTimer = null;
  }

  const anchor = { x: 3550, y: 1010 }; // 目標座標；要改回 (790, 2345) 直接替換即可
  const arriveDist = 250;              // 距終點小於等於此距離即停 (px)
  const hopSwitchDist = 250;           // 靠近當前跳板目標小於等於此距離就取消並切下一個 (px)
  const maxHopDist = 1500;             // 單跳最大跨距 (px)，越大跳數越少
  const targetName = "";               // 想指定怪名可填入，例如 "長矛摩斯"
  const perTargetTimeout = 15000;      // 單跳逾時上限 (ms)
  const switchDelay = 200;             // 換跳間隔 (ms)

  // 1. 起跑前一次規劃最少跳數的跳板清單，途中不再重算插隊
  const planRoute = () => {
    const snap = window.tw212World.snapshot();
    const me = snap.state.self;
    const alive = (snap.state.monsters || [])
      .filter(m => !m.dead && !m.returning && (m.hp === undefined || m.hp > 0))
      .filter(m => !targetName || m.name === targetName);

    const used = new Set();
    const route = [];
    let curX = me.x;
    let curY = me.y;

    for (let i = 0; i < 10; i++) {
      const curRemain = Math.hypot(anchor.x - curX, anchor.y - curY);
      if (curRemain <= arriveDist) break;

      const best = alive
        .filter(m => !used.has(m.id))
        .map(m => ({
          id: m.id,
          name: m.name,
          x: m.x,
          y: m.y,
          stepDist: Math.hypot(m.x - curX, m.y - curY),
          anchorDist: Math.hypot(m.x - anchor.x, m.y - anchor.y)
        }))
        .filter(m => m.stepDist <= maxHopDist && m.anchorDist < curRemain)
        .sort((a, b) => a.anchorDist - b.anchorDist)[0];

      if (!best) break;
      used.add(best.id);
      route.push(best);
      curX = best.x;
      curY = best.y;
    }
    return route;
  };

  const queue = planRoute();
  console.log(`已一次規劃完成，共 ${queue.length} 個跳板標的：`);
  console.table(
    queue.map((b, i) => ({
      順序: i + 1,
      代表怪名: b.name,
      id: b.id,
      座標: `(${Math.round(b.x)}, ${Math.round(b.y)})`,
      預計跨距px: Math.round(b.stepDist),
      距終點px: Math.round(b.anchorDist)
    }))
  );

  let index = 0;
  let stopped = false;

  window._stopSeq = (reason = "手動停止") => {
    stopped = true;
    if (window._chaseTimer) {
      clearInterval(window._chaseTimer);
      window._chaseTimer = null;
    }
    if (window._nextTimer) {
      clearTimeout(window._nextTimer);
      window._nextTimer = null;
    }
    window.tw212World.send('release', {});
    window.tw212World.send('stop', {});
    console.log(`推進已停止（${reason}），共執行 ${index}/${queue.length} 跳`);
  };

  // 2. 嚴格照預先規劃的清單逐跳執行
  const runNext = () => {
    if (stopped) return;
    if (index >= queue.length) {
      return window._stopSeq("預定跳板清單已全部執行完畢");
    }

    const planned = queue[index++];
    const snap = window.tw212World.snapshot();
    const me = snap.state.self;
    const mob = (snap.state.monsters || []).find(m => m.id === planned.id);

    if (!mob || mob.dead || (mob.hp !== undefined && mob.hp <= 0)) {
      console.log(`[第 ${index} 跳] ${planned.id} 已死亡或消失，直接跳下一標的`);
      window._nextTimer = setTimeout(runNext, switchDelay);
      return;
    }

    const startX = me.x;
    const startY = me.y;
    const curDist = Math.round(Math.hypot(mob.x - me.x, mob.y - me.y));
    const curAnchorDist = Math.round(Math.hypot(mob.x - anchor.x, mob.y - anchor.y));

    if (curDist <= hopSwitchDist) {
      console.log(
        `[第 ${index}/${queue.length} 跳] 已在【${mob.name}】(${mob.id}) ${curDist}px 內（<= ${hopSwitchDist}px），直接切下一標的`
      );
      window._nextTimer = setTimeout(runNext, switchDelay);
      return;
    }

    window.tw212World.send('target', { targetId: mob.id });
    window.tw212World.send('stop', {});
    window.tw212World.send('basic', { approach: true });

    console.log(
      `[第 ${index}/${queue.length} 跳] 鎖定：【${mob.name}】(${mob.id})｜` +
      `距人物 ${curDist}px｜怪距終點 ${curAnchorDist}px`
    );

    const startedAt = Date.now();
    const finishCurrent = (reason) => {
      clearInterval(window._chaseTimer);
      window._chaseTimer = null;

      window.tw212World.send('release', {});
      window.tw212World.send('stop', {});

      const endSnap = window.tw212World.snapshot();
      const endMe = endSnap.state.self;
      const moved = Math.round(Math.hypot(endMe.x - startX, endMe.y - startY));
      const remain = Math.round(Math.hypot(anchor.x - endMe.x, anchor.y - endMe.y));

      console.log(
        `└ 結束【${mob.name}】（${reason}）｜本跳移動 ${moved}px｜距終點剩餘 ${remain}px`
      );
      window._nextTimer = setTimeout(runNext, switchDelay);
    };

    window._chaseTimer = setInterval(() => {
      if (stopped) return;
      const curSnap = window.tw212World.snapshot();
      const curMe = curSnap.state.self;
      const curRemain = Math.hypot(anchor.x - curMe.x, anchor.y - curMe.y);

      if (curRemain <= arriveDist) {
        return finishCurrent(`已進入終點 ${arriveDist}px 範圍`);
      }

      const curMob = (curSnap.state.monsters || []).find(m => m.id === mob.id);
      if (!curMob || curMob.dead || (curMob.hp !== undefined && curMob.hp <= 0)) {
        return finishCurrent("目標已死亡或消失");
      }

      const curMobDist = Math.hypot(curMob.x - curMe.x, curMob.y - curMe.y);
      if (curMobDist <= hopSwitchDist) {
        return finishCurrent(`已靠近目標 ${Math.round(curMobDist)}px（<= ${hopSwitchDist}px），提前換跳`);
      }

      if (Date.now() - startedAt > perTargetTimeout) {
        return finishCurrent(`已達 ${perTargetTimeout / 1000} 秒上限`);
      }
      window.tw212World.send('keepalive', {});
    }, 250);
  };

  runNext();
})();


// 動手寫 .ps1 之前，先在 DevTools Console 跑一段「環境指紋」檢查，
// 把目標 window 的完整網址、是否為跨網域 iframe、以及是否藏有同源 
// about:blank 子 frame 一次印出來，再讓 .ps1 固定用 location.href 
// 精準比對 executionContext，就能一次對齊、不用反覆除錯。
// 1. 動手寫 .ps1 前，先在 DevTools Console 確認 4 個身分欄位
// 把下拉選單切到「手動貼腳本確定會動」的那一層，直接執行這一行：
({
  href: location.href,
  origin: location.origin,
  isTop: window === window.top,
  childFrames: [...document.querySelectorAll('iframe')].map(f => f.src || '(empty/about:blank)'),
  hasTargetDom: !!document.getElementById('目標元素ID')
})


// • isTop: false：代表目標在子 iframe 裡，.ps1 必須走 /json/version browser WebSocket 搭配 Target.setAutoAttach（flatten = $true）附掛子 target，不能只連外層 page。
// • childFrames 裡出現 (empty/about:blank)：代表同一個 origin 底下藏了繼承權限的空子 frame，CDP 吐出的第一個 isDefault context 很可能是錯的，絕對不能抓第一個就跳出。
// • href 的獨特關鍵字：挑一段只有目標頁面才有的路徑片段（例如 tw212-world-phone），當作 .ps1 唯一認定的指紋。
// • hasTargetDom: true：確認目標 DOM 真的住在這一層，不是再往下一層的 window.frames 裡。

// 2. 寫 .ps1 時直接套用的 4 條固定規則

// 1. 入口一律連 /json/version 的 browser WebSocket：不要連 /json 裡單一分頁的 webSocketDebuggerUrl，這樣一開始就能和 chrome://inspect 共存、隨時並排對照。
// 2. 用 location.href 篩選 executionContext，不盲抓第一個 isDefault：收集所有 isDefault = $true 且 origin 相符的候選 contextId，逐一評估 location.href，只選中符合目標網址關鍵字的那一個。
// 3. 在被注入的 .js 開頭回傳環境指紋：讓 Runtime.evaluate（帶 returnByValue = $true）直接回傳 href、關鍵監聽器布林值與目標 DOM 是否存在，啟動當下 1 秒內就能確認有沒有掛對 window。
// 4. 腳本本身做成可重複注入（冪等）：初始化時先清掉前一次掛載的 eventHandler 與 observer，這樣測試期間就算重複跑 .ps1，也不會疊加多份監聽器互相搶狀態。

// 3. 驗證時只留一份注入

// • 第一次測試 .ps1 時，DevTools Console 保持停在對應的下拉選單層級當「唯讀監視器」，不要同時手動貼第二份 .js。
// • 只要在 Console 查 window 上的旗標回傳 true，就代表 .ps1 與 DevTools 已經落在同一個執行環境裡，接下來可以直接關掉 DevTools 掛機。
// 如果你想把這套檢查流程留作以後新專案的公版，我可以幫你整理成一份 通用的 .ps1 注入範本（只要填網址關鍵字與 .js 檔名就能直接套用）。



// 快捷鍵觸發
// 直接抓出 #1 可見快捷格並觸發一次（順便看外層委派了哪個事件）
(() => {
  const btn = [...document.querySelectorAll('[data-slot-index="0"]')]
    .find(el => el.getBoundingClientRect().width > 0);
  if (!btn) {
    console.warn('找不到可見的 data-slot-index="0"');
    return;
  }

  let p = btn.parentElement;
  for (let i = 1; i <= 4 && p; i++, p = p.parentElement) {
    const evs = Object.keys(getEventListeners(p));
    if (evs.length) console.log(`外層 ${i}:`, p.tagName, p.className, evs);
  }

  const origWsSend = WebSocket.prototype.send;
  WebSocket.prototype.send = function (data) {
    if (typeof data === 'string' && !data.includes('"keepalive"')) {
      console.log('[前端轉出的 WS 封包]', data);
    }
    return origWsSend.call(this, data);
  };

  btn.click();

  setTimeout(() => {
    WebSocket.prototype.send = origWsSend;
  }, 800);
})();


//快捷鍵換裝備 #5
(() => {
  const skillBtn = [...document.querySelectorAll('[data-slot-index="0"]')]
    .find(el => el.getBoundingClientRect().width > 0);
  const container = skillBtn?.parentElement;
  if (!container) {
    console.warn('找不到可見快捷格的外層 DIV');
    return;
  }

  const listeners = getEventListeners(container);
  for (const ev of ['click', 'pointerdown']) {
    console.log(`=== 外層 DIV [${ev}]（共 ${(listeners[ev] || []).length} 筆）===`);
    (listeners[ev] || []).forEach((item, i) => {
      console.log(`#${i}:`, item.listener.toString());
    });
  }

  // 順便對可見的裝備格（主列第 6 格：slotIndex="5"）做一次 .click() 觀察轉出的封包
  const equipBtn = [...document.querySelectorAll('[data-slot-index="5"]')]
    .find(el => el.getBoundingClientRect().width > 0);
  if (!equipBtn) return;

  console.log('=== 測試觸發裝備格 ===', { ...equipBtn.dataset });
  const origWsSend = WebSocket.prototype.send;
  WebSocket.prototype.send = function (data) {
    if (typeof data === 'string' && !data.includes('"keepalive"')) {
      console.log('[裝備格轉出的 WS 封包]', data);
    }
    return origWsSend.call(this, data);
  };

  equipBtn.click();
  setTimeout(() => {
    WebSocket.prototype.send = origWsSend;
  }, 800);
})();
