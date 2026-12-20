(() => {
  if (window._presenceObserver) window._presenceObserver.disconnect();
  if (window._presenceEventHandler) window.removeEventListener('tw212-social330', window._presenceEventHandler);
  window._captchaLogs = window._captchaLogs || [];

  const MAP = {
    "1011111": "0",
    "1110000": "1",
    "0000011": "1",
    "1110110": "2",
    "1110011": "3",
    "0101011": "4",
    "1111001": "5",
    "1111101": "6",
    "1100010": "7", // 200x64 原圖 (30x42) 實測
    "1100110": "7", // 1280x720 截圖 (21x29) 實測
    "1000011": "7",
    "1000010": "7",
    "1000000": "7",
    "1111111": "8",
    "1111011": "9"
  };

  function solveTightBox(imgEl) {
    const w = imgEl.naturalWidth || 200, h = imgEl.naturalHeight || 64;
    const cvs = document.createElement('canvas'); cvs.width = w; cvs.height = h;
    const ctx = cvs.getContext('2d'); ctx.drawImage(imgEl, 0, 0);
    const d = ctx.getImageData(0, 0, w, h).data;
    const isBlack = (x, y) => {
      const i = (y * w + x) * 4;
      return d[i] < 120 && d[i + 1] < 120 && d[i + 2] < 120;
    };

    const cols = [];
    let inChar = false, startX = 0;
    for (let x = 0; x < w; x++) {
      let hasBlack = false;
      for (let y = 4; y < h - 4; y++) { if (isBlack(x, y)) { hasBlack = true; break; } }
      if (hasBlack && !inChar) { inChar = true; startX = x; }
      else if (!hasBlack && inChar) { inChar = false; if (x - startX >= 3) cols.push([startX, x - 1]); }
    }
    if (inChar && w - startX >= 3) cols.push([startX, w - 1]);

    let ans = "", codes = [];
    for (const [x1, x2] of cols) {
      let y1 = h, y2 = 0;
      for (let y = 0; y < h; y++) {
        for (let x = x1; x <= x2; x++) {
          if (isBlack(x, y)) { if (y < y1) y1 = y; if (y > y2) y2 = y; }
        }
      }
      const cw = x2 - x1 + 1, ch = y2 - y1 + 1;
      if (cw < ch * 0.55) { ans += "1"; codes.push(`narrow-1(${cw}x${ch})`); continue; }

      const dark = (rx, ry) => {
        const px = Math.round(x1 + (cw - 1) * rx), py = Math.round(y1 + (ch - 1) * ry);
        for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
          if (px + ox >= 0 && px + ox < w && py + oy >= 0 && py + oy < h && isBlack(px + ox, py + oy)) return 1;
        }
        return 0;
      };

      const code = [
        dark(0.50, 0.10), dark(0.50, 0.50), dark(0.50, 0.90),
        dark(0.15, 0.30), dark(0.15, 0.70), dark(0.85, 0.30), dark(0.85, 0.70)
      ].join("");
      codes.push(`${code}(${cw}x${ch})`);
      ans += (MAP[code] || "?");
    }
    return { ans, codes, src: imgEl.src };
  }

  function processPanel() {
    const panel = document.getElementById('presenceCheck1103');
    if (!panel || panel.hidden) return;
    const img = panel.querySelector('img');
    const input = panel.querySelector('input');
    const btn = panel.querySelector('button');
    if (!img || !img.src || img.hidden) return;

    const run = () => {
      if (img.dataset.solved === img.src) return;
      img.dataset.solved = img.src;
      const res = solveTightBox(img);
      window._captchaLogs.push({ time: new Date().toLocaleTimeString(), ...res });
      console.log("【v4 自動外框法捕捉！】辨識結果:", res.ans, "編碼:", res.codes);

      if (input && res.ans.length === 4 && !res.ans.includes("?")) {
        input.value = res.ans;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        console.log("已自動填入驗證碼:", res.ans);
        // 確認準確無誤後，取消下方註解即可自動按送出：
        if (btn && !btn.disabled) btn.click();
      }
    };

    if (img.complete && img.naturalWidth > 0) run();
    else img.onload = run;
  }

  window._presenceEventHandler = (e) => {
    if (e.detail && e.detail.presence1103) setTimeout(processPanel, 50);
  };
  window.addEventListener('tw212-social330', window._presenceEventHandler);

  window._presenceObserver = new MutationObserver(processPanel);
  window._presenceObserver.observe(document.body, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'src']
  });

  console.log("已更新【自動外框定位版 v4（含 30x42 原圖 7 = 1100010）】監聽器，待命中...");
  
    return { ok: true, eventHandler: !!window._presenceEventHandler, observer: !!window._presenceObserver };

})();