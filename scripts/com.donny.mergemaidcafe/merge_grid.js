// merge_grid.js
// 在指定的格子區域 (grid) 中，找出相似物品並執行點擊合併。
// 依賴：donnyLib.js 提供的 isSameColor、parseColor、checkPointColor 等函式，以及全域的 rbm, config。

(function(global){

    // 預設選項
    var DEFAULTS = {
        x: 75,           // 區域左上 X (根據使用者量測)
        y: 408,          // 區域左上 Y (根據使用者量測)
        width: 567,      // 區域寬 (像素) = 7 cols * 81
        height: 729,     // 區域高 (像素) = 9 rows * 81
        cols: 7,         // 欄數
        rows: 9,         // 列數
        sampleGrid: 3,   // 每格採樣 NxN 點取平均
        diff: 30,        // 顏色相似度容差 (isSameColor)
        mergeThreshold: 3, // 幾個相同就執行合併 (遊戲可能需 3 合成)
        tapHold: 60,
        tapDelay: 120,
        ignoreEmptyThreshold: 15 // 若格子平均色接近背景則視為空
    };

    function mergeGrid(options) {
        // 支援兩種模式：
        // - mode: 'color' (預設) 使用顏色平均分群
        // - mode: 'template' 使用 template array 與 rbm.findImage 在每格中尋找樣板
        if (!config.isRunning) return false;
        var opt = extend({}, DEFAULTS, options || {});

        if (opt.mode && opt.mode === 'template') {
            return mergeGridByTemplates(opt);
        }

        // color mode (原本實作)
        var cellW = Math.floor(opt.width / opt.cols);
        var cellH = Math.floor(opt.height / opt.rows);

        // 抓一次整體畫面，提高效能
        var screen = getScreenshot();

        var cells = [];

        for (var r = 0; r < opt.rows; r++) {
            for (var c = 0; c < opt.cols; c++) {
                if (!config.isRunning) { releaseImage(screen); return false; }

                var cellX = opt.x + c * cellW;
                var cellY = opt.y + r * cellH;

                var crop = cropImage(screen, cellX, cellY, cellW, cellH);
                var avg = sampleAverageColor(crop, opt.sampleGrid);
                releaseImage(crop);

                var empty = isLikelyEmpty(avg, opt.ignoreEmptyThreshold);

                cells.push({row: r, col: c, x: cellX, y: cellY, cx: cellX + Math.floor(cellW/2), cy: cellY + Math.floor(cellH/2), avg: avg, empty: empty});
            }
        }

        releaseImage(screen);

        // 分群：把顏色相近的歸為同一群
        var groups = [];
        for (var i = 0; i < cells.length; i++) {
            if (cells[i].empty) continue; // 跳過空格
            var placed = false;
            for (var g = 0; g < groups.length; g++) {
                if (isSameColor(groups[g].rep.avg, cells[i].avg, opt.diff)) {
                    groups[g].members.push(cells[i]);
                    placed = true;
                    break;
                }
            }
            if (!placed) {
                groups.push({rep: cells[i], members: [cells[i]]});
            }
        }

        // 針對每個群組，如果成員數 >= mergeThreshold，執行合併操作
        var mergedCount = 0;
        for (var gi = 0; gi < groups.length; gi++) {
            var members = groups[gi].members;
            if (members.length >= opt.mergeThreshold) {
                // 執行合併：依序點擊群組內的格子
                for (var mi = 0; mi < members.length; mi++) {
                    if (!config.isRunning) return mergedCount;
                    var m = members[mi];
                    tap(m.cx, m.cy, opt.tapHold);
                    sleep(opt.tapDelay);
                }
                mergedCount += members.length;
                // 等待合併動畫時間
                sleep(600);
            }
        }

        return mergedCount;
    }

    // 使用 template 模式來偵測每格物品（優先使用 rbm.findImage）
    function mergeGridByTemplates(opt) {
        if (!config.isRunning) return false;
        if (!opt.templates || !Array.isArray(opt.templates) || opt.templates.length === 0) {
            console.log('mergeGridByTemplates: templates 參數缺失');
            return false;
        }
        var siml = opt.similarity || 0.90;

        var cellW = Math.floor(opt.width / opt.cols);
        var cellH = Math.floor(opt.height / opt.rows);

        // 先對整個區域 keepScreenshotPartial，然後對每個 template 呼叫 rbm.findImages
        rbm.keepScreenshotPartial(opt.x, opt.y, opt.x + opt.width, opt.y + opt.height);

        var allMatches = [];
        var countLimit = opt.cols * opt.rows;
        for (var ti = 0; ti < opt.templates.length; ti++) {
            if (!config.isRunning) { rbm.releaseScreenshot(); return false; }
            var tpl = opt.templates[ti];
            var results = rbm.findImages(tpl, siml, countLimit, false);
            if (results && results.length > 0) {
                for (var k = 0; k < results.length; k++) {
                    var r = results[k];
                    // rbm.findImages 已回傳全域座標 (考慮 partialOffsetXY)，直接記錄 template 名稱
                    allMatches.push({template: tpl, x: r.x, y: r.y, width: r.width, height: r.height, score: r.score});
                }
            }
        }

        rbm.releaseScreenshot();

        // 把 matches 依 cell 分配
        var cellsByTemplate = {};
        for (var i = 0; i < allMatches.length; i++) {
            var m = allMatches[i];
            // 對應到 grid 的 col/row（注意 r.x,r.y 為圖片左上）
            var centerX = m.x + Math.floor(m.width/2);
            var centerY = m.y + Math.floor(m.height/2);
            var relX = centerX - opt.x;
            var relY = centerY - opt.y;
            if (relX < 0 || relY < 0 || relX >= opt.width || relY >= opt.height) continue;
            var col = Math.min(opt.cols - 1, Math.max(0, Math.floor(relX / cellW)));
            var row = Math.min(opt.rows - 1, Math.max(0, Math.floor(relY / cellH)));
            var cx = opt.x + col * cellW + Math.floor(cellW/2);
            var cy = opt.y + row * cellH + Math.floor(cellH/2);
            if (!cellsByTemplate[m.template]) cellsByTemplate[m.template] = {};
            var key = row + '_' + col;
            // 避免同格重複加入
            if (!cellsByTemplate[m.template][key]) {
                cellsByTemplate[m.template][key] = {row: row, col: col, cx: cx, cy: cy, matches: []};
            }
            cellsByTemplate[m.template][key].matches.push(m);
        }

        // 轉換為群組陣列並執行合併
        var mergedCount = 0;
        for (var tplName in cellsByTemplate) {
            if (!cellsByTemplate.hasOwnProperty(tplName)) continue;
            var map = cellsByTemplate[tplName];
            var members = [];
            for (var k in map) { if (map.hasOwnProperty(k)) members.push(map[k]); }
            if (members.length >= opt.mergeThreshold) {
                // 點擊合併：依序點擊每個格子中心
                for (var mi = 0; mi < members.length; mi++) {
                    if (!config.isRunning) return mergedCount;
                    var m = members[mi];
                    tap(m.cx, m.cy, opt.tapHold);
                    sleep(opt.tapDelay);
                }
                mergedCount += members.length;
                sleep(600);
            }
        }

        return mergedCount;
    }

    // 工具函式
    function extend(dest) {
        for (var i = 1; i < arguments.length; i++) {
            var src = arguments[i];
            for (var k in src) if (src.hasOwnProperty(k)) dest[k] = src[k];
        }
        return dest;
    }

    function sampleAverageColor(image, gridN) {
        // 在小圖像內以 gridN x gridN 採樣，計算平均 RGB
        var w = getImageWidth(image);
        var h = getImageHeight(image);
        var sumR = 0, sumG = 0, sumB = 0, count = 0;
        if (gridN < 1) gridN = 1;
        for (var yi = 0; yi < gridN; yi++) {
            for (var xi = 0; xi < gridN; xi++) {
                var sx = Math.floor((xi + 0.5) * w / gridN);
                var sy = Math.floor((yi + 0.5) * h / gridN);
                var p = getImageColor(image, sx, sy);
                sumR += p.r; sumG += p.g; sumB += p.b; count++;
            }
        }
        return {r: Math.floor(sumR/count), g: Math.floor(sumG/count), b: Math.floor(sumB/count)};
    }

    function isLikelyEmpty(avgColor, threshold) {
        // 很簡單的判斷：若顏色接近背景（例如偏灰或接近窄範圍）視為空白
        // 這裡使用三色差距小於 threshold 的情況判定為空白（需視情境微調）
        var max = Math.max(avgColor.r, avgColor.g, avgColor.b);
        var min = Math.min(avgColor.r, avgColor.g, avgColor.b);
        return (max - min) <= threshold && max > 220; // 很亮且差異小，通常是背景格子
    }

    // 讓全域可呼叫
    global.mergeGrid = mergeGrid;

})(this);
