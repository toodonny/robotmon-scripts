[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

# 設定獨立視窗標題
$Host.UI.RawUI.WindowTitle = "Robotmon 即時 Log 監控 (自動防中斷看門狗版)"

# 1. 最優先：直接抓取目前背景執行中的模擬器 adb.exe
$adb = (Get-Process adb, nox_adb -ErrorAction SilentlyContinue | Select-Object -First 1).Path

# 2. 備援：若背景沒有執行中的 adb，再依序尋找各電腦的本地路徑
if (-not $adb -or -not (Test-Path $adb)) {
    $candidatePaths = @(
        (Join-Path $PSScriptRoot "bin\adb.exe"),
        "E:\github\robotmon-scripts\scripts\com.donny.RomanbardJumo\bin\adb.exe",
        "C:\VS_CODE\robotmon\robotmon-scripts\scripts\com.donny.RomanbardJumo\bin\adb.exe"
    )
    $adb = $candidatePaths | Where-Object { Test-Path $_ } | Select-Object -First 1
}

if (-not $adb) {
    Write-Host "Error: adb.exe not found! Please start your emulator first." -ForegroundColor Red
    exit
}

Write-Host "Using ADB: $adb" -ForegroundColor Cyan

$device = "emulator-5554"

# 【懸浮球點擊座標設定】（依據你先前量測的左上角 0,0 狀態：笑臉中心 25,25；停止/播放鈕中心 76,25）
$btnPosX = 76
$btnPosY = 25

# 冷卻計時器（避免同一次 Reset 連續印出多行導致重複觸發點擊）
$lastRestartTime = [DateTime]::MinValue

& $adb disconnect 127.0.0.1:5555 2>$null | Out-Null
& $adb -s $device logcat -c

Write-Host "Listening to Robotmon Log with Auto-Restart Watchdog (Press Ctrl+C to stop)..." -ForegroundColor Green
Write-Host "--------------------------------------------------"

& $adb -s $device logcat -v time -s GoLog:I | ForEach-Object {
    if ($_ -match "^\d{2}-\d{2}\s+(\d{2}:\d{2}:\d{2}\.\d{3})\s+I/GoLog\s*\(\s*\d+\):\s*(.*)$") {
        $time = $matches.Item(1)
        $msg  = $matches.Item(2)
        
        if ($msg -notmatch "^(init device: set PATH|Set CPU Number|timeout)") {
            Write-Host "[$time] " -ForegroundColor Red -NoNewline
            Write-Host $msg -ForegroundColor Gray

            # 【看門狗核心邏輯】偵測到虛擬機被強制重置
            if ($msg -match "Script VM Reset") {
                # 檢查距離上次重啟是否已超過 15 秒（防止同一次中斷連發兩行 Reset 造成連點兩下）
                if (((Get-Date) - $lastRestartTime).TotalSeconds -gt 15) {
                    $lastRestartTime = Get-Date
                    Start-Sleep -Seconds 2
                    
                    # 讀取模擬器中的人工停止旗標（0:掛機中, 1:人工手動按暫停）
                    $manualFlag = (& $adb -s $device shell "cat /sdcard/rm_manual_stop.txt 2>/dev/null").Trim()
                    
                    if ($manualFlag -eq "1") {
                        Write-Host "[$time] 【看門狗待機】偵測到人工手動停止 (manual_stop = 1)，不自動重啟。" -ForegroundColor Yellow
                    }
                    else {
                        Write-Host "[$time] 【看門狗觸發】偵測到異常/限時中斷 (manual_stop = $manualFlag)，執行自動重啟！" -ForegroundColor Green
                        
                        # 1. 先點一次方塊停止鈕 (76, 25)，讓卡住的方塊圖示變回三角形播放鈕
                        & $adb -s $device shell "input tap $btnPosX $btnPosY"
                        Start-Sleep -Milliseconds 800
                        
                        # 2. 再點一次播放鈕 (76, 25)，正式重新啟動腳本並重置 8 小時計時器
                        & $adb -s $device shell "input tap $btnPosX $btnPosY"
                        Write-Host "[$time] 【看門狗完成】已自動點擊重新啟動掛機！" -ForegroundColor Cyan
                    }
                }
            }
        }
    }
    else {
        Write-Host $_ -ForegroundColor DarkGray
    }
}
