[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$adb = "E:\github\robotmon-scripts\scripts\com.donny.RomanbardJumo\bin\adb.exe"
$device = "emulator-5554"

& $adb disconnect 127.0.0.1:5555 | Out-Null
& $adb -s $device logcat -c

Write-Host "Listening to Robotmon Script Log (Press Ctrl+C to stop)..." -ForegroundColor Green
Write-Host "--------------------------------------------------"

& $adb -s $device logcat -v time -s GoLog:I | ForEach-Object {
    # 拆解 adb logcat 的時間與訊息內容
    if ($_ -match "^\d{2}-\d{2}\s+(\d{2}:\d{2}:\d{2}\.\d{3})\s+I/GoLog\s*\(\s*\d+\):\s*(.*)$") {
        $time = $matches[1]
        $msg  = $matches[2]
        
        # 前半段：[時間] 印出紅色（-NoNewline 代表不換行）
        Write-Host "[$time] " -ForegroundColor Red -NoNewline
        # 後半段：訊息內容印出白色（或淡灰色 Gray 更接近 VS Code）
        Write-Host $msg -ForegroundColor Gray
    }
    else {
        # 保留系統開頭提示行（如 beginning of main）
        Write-Host $_ -ForegroundColor DarkGray
    }
}
