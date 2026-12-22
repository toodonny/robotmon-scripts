(() => {
  if (window._chaseTimer) {
    clearInterval(window._chaseTimer);
    window._chaseTimer = null;
  }
  if (window._nextTimer) {
    clearTimeout(window._nextTimer);
    window._nextTimer = null;
  }

  const anchor = { x: 5550, y: 5010 }; // 目標終點座標（2F 入口方向）
  const arriveDist = 50;               // 距終點小於等於此距離即停 (px)
  const maxLinkDist = 1000;            // 單次挑怪最大距離 (px)，越小越不易跨走道
  const maxChaseDist = 1800;           // 追擊硬上限 (px)，避開 2000px 原地空跑
  const stuckTimeout = 3000;           // 卡原地且怪未扣血超過此毫秒數就重算目標 (ms)
  const moveEpsilon = 12;              // 判定「人物有在移動」的最小位移 (px)
  const skipCooldown = 15000;          // 卡住的怪暫時跳過多久 (ms)
  const targetName = "";               // 只打指定怪名時填入，例如 "長矛摩斯"
  const ignoreNames = [];              // 想跳過木箱就改成 ["木箱"]
  const perTargetTimeout = 30000;      // 單隻總逾時上限 (ms)
  const switchDelay = 50;              // 換怪間隔 (ms)

  // 第 2 種技能機制參數：cast + preserveBasic: true（不送 stop，不打斷追擊跑動）
  const skillSlotIndex = "0";          // "0" = 主列第 1 格快捷
  const skillTriggerDist = 280;         // 貼近近戰判定距離再送 cast (px)
  const skillInterval = 500;           // 嘗試間隔 (ms)，貼身連點手感
  let lastSkillAt = 0;

  const safeZonesByMap = {
    "3001": [
      { x: 940, y: 1488, r: 350 }      // 魔窟1樓傳送點保護區
    ]
  };

  const isInSafeZone = (mapId, x, y) => {
    const zones = safeZonesByMap[String(mapId ?? "")] || [];
    return zones.some(z => Math.hypot(x - z.x, y - z.y) <= z.r);
  };

  const skipUntil = new Map();
  let killedCount = 0;
  let stopped = false;

  const pickNextMob = (me) => {
    const now = Date.now();
    const snap = window.tw212World.snapshot();
    const limit = Math.min(maxLinkDist, maxChaseDist);

    return (snap.state.monsters || [])
      .filter(m => !m.dead && !m.returning && (m.hp === undefined || m.hp > 0))
      .filter(m => !targetName || m.name === targetName)
      .filter(m => !ignoreNames.includes(m.name))
      .filter(m => !isInSafeZone(snap.state.mapId, m.x, m.y))
      .filter(m => (skipUntil.get(m.id) || 0) <= now)
      .map(m => ({
        mob: m,
        dist: Math.hypot(m.x - me.x, m.y - me.y),
        anchorDist: Math.hypot(m.x - anchor.x, m.y - anchor.y)
      }))
      .filter(item => item.dist <= limit)
      .sort((a, b) => a.dist - b.dist)[0] || null;
  };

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
    console.log(`動態鏈式清場（第 2 種 cast）已停止（${reason}），共擊倒 ${killedCount} 隻`);
  };

  const runNext = () => {
    if (stopped) return;
    const snap = window.tw212World.snapshot();
    const me = snap.state.self;
    const remain = Math.hypot(anchor.x - me.x, anchor.y - me.y);

    if (remain <= arriveDist) {
      return window._stopSeq(`已抵達終點 ${arriveDist}px 範圍`);
    }

    const picked = pickNextMob(me);
    if (!picked) {
      window._nextTimer = setTimeout(runNext, 500);
      return;
    }

    const { mob, dist } = picked;
    window.tw212World.send('target', { targetId: mob.id });
    window.tw212World.send('stop', {});
    window.tw212World.send('basic', { approach: true });
    console.log(`[即時重算] 鎖定【${mob.name}】(${mob.id})｜距人物 ${Math.round(dist)}px｜距終點 ${Math.round(remain)}px`);

    const startedAt = Date.now();
    let lastProgressAt = startedAt;
    let lastX = me.x;
    let lastY = me.y;
    let lastHp = mob.hp;

    const releaseAndNext = (msg) => {
      clearInterval(window._chaseTimer);
      window._chaseTimer = null;
      window.tw212World.send('release', {});
      window.tw212World.send('stop', {});
      console.log(msg);
      window._nextTimer = setTimeout(runNext, switchDelay);
    };

    window._chaseTimer = setInterval(() => {
      if (stopped) return;
      const now = Date.now();
      const s = window.tw212World.snapshot();
      const curMe = s.state.self;
      const curRemain = Math.hypot(anchor.x - curMe.x, anchor.y - curMe.y);

      if (curRemain <= arriveDist) {
        return window._stopSeq(`已抵達終點 ${arriveDist}px 範圍`);
      }

      const curMob = (s.state.monsters || []).find(m => m.id === mob.id);
      if (!curMob || curMob.dead || (curMob.hp !== undefined && curMob.hp <= 0)) {
        killedCount++;
        return releaseAndNext(`└ 已擊倒【${mob.name}】（累計 ${killedCount}）｜距終點剩餘 ${Math.round(curRemain)}px`);
      }

      const curMobDist = Math.hypot(curMob.x - curMe.x, curMob.y - curMe.y);
      if (curMobDist <= skillTriggerDist && now - lastSkillAt >= skillInterval) {
        const skillBtn = [...document.querySelectorAll(`[data-slot-index="${skillSlotIndex}"]`)]
          .find(el => el.getBoundingClientRect().width > 0);
        const binding = skillBtn?.dataset.binding || "";
        if (binding && !binding.startsWith("item:") && binding !== "innate_return") {
          lastSkillAt = now;
          window.tw212World.send('cast', { skillId: binding, preserveBasic: true });
          console.log(`  ↳ [第 2 種 cast] 距怪 ${Math.round(curMobDist)}px，送出 ${binding}（preserveBasic: true）`);
        }
      }

      const moved = Math.hypot(curMe.x - lastX, curMe.y - lastY);
      const hpDropped = curMob.hp !== undefined && lastHp !== undefined && curMob.hp < lastHp;

      if (moved >= moveEpsilon || hpDropped) {
        lastProgressAt = now;
        lastX = curMe.x;
        lastY = curMe.y;
        lastHp = curMob.hp;
      } else if (now - lastProgressAt >= stuckTimeout) {
        skipUntil.set(mob.id, now + skipCooldown);
        return releaseAndNext(`└ 卡原地 ${stuckTimeout / 1000} 秒且未扣血，暫跳過【${mob.name}】並重算目標`);
      }

      if (now - startedAt > perTargetTimeout) {
        skipUntil.set(mob.id, now + skipCooldown);
        return releaseAndNext(`└ 逾時跳過【${mob.name}】並重算目標`);
      }

      window.tw212World.send('keepalive', {});
    }, 250);
  };

  runNext();
  return { ok: true, mode: "dynamic-chain-cast", skillSlotIndex, skillTriggerDist, skillInterval };
})();
