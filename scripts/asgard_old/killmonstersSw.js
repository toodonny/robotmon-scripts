(() => {
  if (window._chaseTimer) {
    clearInterval(window._chaseTimer);
    window._chaseTimer = null;
  }
  if (window._nextTimer) {
    clearTimeout(window._nextTimer);
    window._nextTimer = null;
  }

  const anchor = { x: 5550, y: 5010 }; // 目標座標；要改回 (790, 2345) 直接替換即可
  const arriveDist = 50;              // 距終點小於等於此距離即停 (px)
  const hopSwitchDist = 50;           // 靠近當前跳板目標小於等於此距離就取消並切下一個 (px)
  const maxHopDist = 250;             // 單跳最大跨距 (px)，越大跳數越少
  const targetName = "";               // 想指定怪名可填入，例如 "長矛摩斯"
  const killTarget = true;             // true = 打倒怪才換跳；false = 靠近 hopSwitchDist 就取消換跳
  const perTargetTimeout = killTarget ? 30000 : 15000;      // 單跳逾時上限 (ms)
  const switchDelay = 50;             // 換跳間隔 (ms)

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
        .sort((a, b) => killTarget ? a.stepDist - b.stepDist : a.anchorDist - b.anchorDist)[0];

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

    if (!killTarget && curDist <= hopSwitchDist) {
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
      if (!killTarget && curMobDist <= hopSwitchDist) {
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