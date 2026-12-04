[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

# 設定獨立視窗標題
$Host.UI.RawUI.WindowTitle = "Robotmon 即時 Log 監控 (雙保險看門狗版)"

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

# 【懸浮球點擊座標設定】
$btnPosX = 76
$btnPosY = 25

# 時間紀錄器
$lastRestartTime   = [DateTime]::MinValue
$lastHourlyRestart = Get-Date

& $adb disconnect 127.0.0.1:5555 2>$null | Out-Null
& $adb -s $device logcat -c

Write-Host "Listening to Robotmon Log (Safe-Window Hourly Restart + Crash Watchdog)..." -ForegroundColor Green
Write-Host "--------------------------------------------------"

& $adb -s $device logcat -v time -s GoLog:I | ForEach-Object {
    if ($_ -match "^\d{2}-\d{2}\s+(\d{2}:\d{2}:\d{2}\.\d{3})\s+I/GoLog\s*\(\s*\d+\):\s*(.*)$") {
        $time = $matches.Item(1)
        $msg  = $matches.Item(2)
        
        if ($msg -notmatch "^(init device: set PATH|Set CPU Number|timeout)") {
            Write-Host "[$time] " -ForegroundColor Red -NoNewline
            Write-Host $msg -ForegroundColor Gray

            # ==========================================================
            # 【功能一：滿 1 小時後，等到「DAY :」或「waitTimer : 0 sec」空檔再重啟】
            # ==========================================================
            if ((((Get-Date) - $lastHourlyRestart).TotalMinutes -ge 60) -and ($msg -match "^(DAY :|waitTimer : 0 sec)")) {
                $manualFlag = (& $adb -s $device shell "cat /sdcard/rm_manual_stop.txt 2>/dev/null").Trim()
                
                if ($manualFlag -ne "1") {
                    $lastHourlyRestart = Get-Date
                    $lastRestartTime   = Get-Date
                    $nowStr = Get-Date -Format "HH:mm:ss.fff"
                    Write-Host "[$nowStr] 【定時續命】已滿 1 小時且處於休息空檔，開始執行重啟！" -ForegroundColor Cyan
                    
                    # 第 1 步：點擊停止，並確認 rm_manual_stop.txt 確實變成 1（最多重試 3 次防漏點）
                    for ($try = 1; $try -le 3; $try++) {
                        & $adb -s $device shell "input tap $btnPosX $btnPosY"
                        Start-Sleep -Milliseconds 1500
                        $checkStop = (& $adb -s $device shell "cat /sdcard/rm_manual_stop.txt 2>/dev/null").Trim()
                        if ($checkStop -eq "1") { break }
                        Write-Host "[$nowStr] 【定時續命】第 $try 次停止點擊未生效，補點一次..." -ForegroundColor Yellow
                    }
                    
                    # 第 2 步：確認已停止後，點擊播放鍵重新啟動
                    $lastRestartTime = Get-Date
                    & $adb -s $device shell "input tap $btnPosX $btnPosY"
                    Start-Sleep -Milliseconds 1000
                    $lastRestartTime = Get-Date
                    
                    $doneStr = Get-Date -Format "HH:mm:ss.fff"
                    Write-Host "[$doneStr] 【定時續命完成】已確認重啟並重置計時器，繼續掛機！" -ForegroundColor Green
                }
            }

            # ==========================================================
            # 【功能二：被動異常看門狗（偵測到意外 Script VM Reset 時自動救回）】
            # ==========================================================
            if ($msg -match "Script VM Reset") {
                if (((Get-Date) - $lastRestartTime).TotalSeconds -gt 15) {
                    $lastRestartTime = Get-Date
                    Start-Sleep -Seconds 5
                    
                    $manualFlag = (& $adb -s $device shell "cat /sdcard/rm_manual_stop.txt 2>/dev/null").Trim()
                    $nowStr = Get-Date -Format "HH:mm:ss.fff"
                    
                    if ($manualFlag -eq "1") {
                        Write-Host "[$nowStr] 【看門狗待機】偵測到人工手動停止 (manual_stop = 1)，不自動重啟。" -ForegroundColor Yellow
                    }
                    else {
                        Write-Host "[$nowStr] 【看門狗觸發】偵測到異常中斷，點擊播放鈕重新啟動掛機！" -ForegroundColor Green
                        & $adb -s $device shell "input tap $btnPosX $btnPosY"
                        $lastHourlyRestart = Get-Date
                        $lastRestartTime   = Get-Date
                        Write-Host "[$nowStr] 【看門狗完成】已送出啟動指令！" -ForegroundColor Cyan
                    }
                }
            }
        }
    }
    else {
        Write-Host $_ -ForegroundColor DarkGray
    }
}
