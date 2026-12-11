# 檔案名稱：launch_romanbard.ps1
# 建議存檔編碼：UTF-8 with BOM（或純英文註解避免 PowerShell 5.1 編碼錯誤）

# 1. 設定目標參數（方便日後修改）
$device     = "emulator-5554"
$pkgName    = "com.r2studio.robotmon"
$scriptName = "com.donny.RomanbardJumo"
$scriptPath = "/storage/emulated/0/Download/Robotmon/scripts/$scriptName"

# 小頭像在模擬器畫面上的座標（請依實際畫面微調）
$iconX = 25
$iconY = 42

# 2. 自動鎖定雷電模擬器內建的 adb.exe（避開舊版 ADB 衝突）
$adb = (Get-Process adb -ErrorAction SilentlyContinue | Select-Object -First 1).Path
if (-not $adb) { $adb = "adb" }

Write-Host "[1/5] Stopping old Robotmon UI process..." -ForegroundColor Gray
& $adb -s $device shell am force-stop $pkgName
Start-Sleep -Milliseconds 500

Write-Host "[2/5] Bringing Robotmon App to foreground..." -ForegroundColor Cyan
& $adb -s $device shell am start -n "$pkgName/.MainActivity" | Out-Null
Start-Sleep -Seconds 5

Write-Host "[3/5] Launching FloatingWidgetService ($scriptName)..." -ForegroundColor Yellow
& $adb -s $device shell "su -c 'am startservice -n $pkgName/.FloatingWidgetService --es file_path $scriptPath --es script_name $scriptName'" | Out-Null
Start-Sleep -Seconds 2

Write-Host "[4/5] Returning to Home screen..." -ForegroundColor Cyan
& $adb -s $device shell input keyevent 3
Start-Sleep -Milliseconds 800

Write-Host "[5/5] Tapping floating icon to expand toolbar..." -ForegroundColor Green
& $adb -s $device shell input tap $iconX $iconY
Start-Sleep -Milliseconds 500

Write-Host "Done! Ready to play." -ForegroundColor Green

