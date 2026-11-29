[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

# 設定獨立視窗標題
$Host.UI.RawUI.WindowTitle = "Robotmon 即時 Log 監控"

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

& $adb disconnect 127.0.0.1:5555 2>$null | Out-Null
& $adb -s $device logcat -c

Write-Host "Listening to Robotmon Script Log (Press Ctrl+C to stop)..." -ForegroundColor Green
Write-Host "--------------------------------------------------"

& $adb -s $device logcat -v time -s GoLog:I | ForEach-Object {
    if ($_ -match "^\d{2}-\d{2}\s+(\d{2}:\d{2}:\d{2}\.\d{3})\s+I/GoLog\s*\(\s*\d+\):\s*(.*)$") {
        $time = $matches.Item(1)
        $msg  = $matches.Item(2)
        
        # 去掉結尾的 $ 符號，避免因為隱藏空白字元導致過濾失效
        if ($msg -notmatch "^(init device: set PATH|Set CPU Number|timeout)") {
            Write-Host "[$time] " -ForegroundColor Red -NoNewline
            Write-Host $msg -ForegroundColor Gray
        }
    }
    else {
        Write-Host $_ -ForegroundColor DarkGray
    }
}
