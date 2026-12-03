@echo off
title Start Mobotmon Service

set "ADB=.\bin\adb.exe"
set "DEVICE=emulator-5554"

for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "(Get-Process adb,nox_adb -ErrorAction SilentlyContinue | Select-Object -First 1).Path"`) do (
    if not "%%i"=="" set "ADB=%%i"
)

echo Using ADB: "%ADB%"

:: 1. 產生包含 Main 與 Main2 的完整啟動腳本
(
echo APK=$(pm path com.r2studio.robotmon ^| cut -d: -f2^)
echo DIR=$(dirname $APK^)
echo pkill -f robotmon.Main
echo export LD_LIBRARY_PATH=/system/lib64:/system/lib:$DIR/lib:$DIR/lib/x86_64
echo export CLASSPATH=$APK
echo /system/bin/nohup /system/bin/app_process64 /system/bin com.r2studio.robotmon.Main ^>/dev/null 2^>^&1 ^&
echo /system/bin/nohup /system/bin/app_process64 /system/bin com.r2studio.robotmon.Main2 ^>/dev/null 2^>^&1 ^&
echo sleep 2
) > "%TEMP%\start_rm.sh"

:: 2. 轉成 Android LF 換行格式並推送執行
powershell -NoProfile -Command "[IO.File]::WriteAllText('%TEMP%\start_rm.sh', ([IO.File]::ReadAllText('%TEMP%\start_rm.sh') -replace \"`r`n\", \"`n\"))"
"%ADB%" -s %DEVICE% push "%TEMP%\start_rm.sh" /sdcard/start_rm.sh >nul

echo Starting Mobotmon Service (Main + Main2)...
"%ADB%" -s %DEVICE% shell "sh /sdcard/start_rm.sh"

:: 3. 檢查進程是否同時出現 Main 與 Main2
echo --- Checking Service Process ---
"%ADB%" -s %DEVICE% shell "ps -A -o ARGS | grep robotmon.Main"

echo.
echo [Done] Please check Mobotmon status!
pause
