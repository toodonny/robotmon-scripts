[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

# 自動抓取模擬器背景執行中的 adb.exe
$adb = (Get-Process adb, nox_adb -ErrorAction SilentlyContinue | Select-Object -First 1).Path
$device = "emulator-5554"

# 清空舊系統日誌，準備錄製你的點擊動作
& $adb -s $device logcat -c

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "【系統動作監聽器已啟動】" -ForegroundColor Green
Write-Host "請現在到模擬器裡：1. 點開 Mobotmon App -> 2. 點選你的腳本" -ForegroundColor Yellow
Write-Host "監聽中（按 Ctrl+C 結束）..." -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Cyan

# 專門監聽 Android 系統啟動頁面 (START u0) 與 Robotmon 內部傳遞的參數
& $adb -s $device logcat -v brief | Select-String -Pattern "START u0.*robotmon|com\.r2studio\.robotmon.*(script|path|intent|Activity)"
