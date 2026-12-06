@echo off
title Start Mobotmon Service

:: 1. 直接優先鎖定家裡 PC 與筆電的雷電原廠 ADB（完全不依賴高權限進程查詢，也不會誤用舊版 bin\adb.exe）
set "ADB="
if exist "C:\LDPlayer\LDPlayer4.0\adb.exe" set "ADB=C:\LDPlayer\LDPlayer4.0\adb.exe"
if exist "C:\LDPlayer\LDPlayer9\adb.exe" set "ADB=C:\LDPlayer\LDPlayer9\adb.exe"
if exist "D:\LDPlayer\LDPlayer4.0\adb.exe" set "ADB=D:\LDPlayer\LDPlayer4.0\adb.exe"
if exist "D:\LDPlayer\LDPlayer9\adb.exe" set "ADB=D:\LDPlayer\LDPlayer9\adb.exe"

:: 若上述固定路徑都不存在，才嘗試偵測背景進程或專案內的 bin\adb.exe
if "%ADB%"=="" (
    for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "(Get-Process adb,nox_adb -ErrorAction SilentlyContinue | Select-Object -First 1).Path"`) do (
        if not "%%i"=="" set "ADB=%%i"
    )
)
if "%ADB%"=="" (
    if exist "%~dp0..\bin\adb.exe" set "ADB=%~dp0..\bin\adb.exe"
)

set "DEVICE=emulator-5554"
echo Using ADB: "%ADB%"

:: 2. 檢查設備狀態，若出現 offline 則自動重啟 ADB 服務並重新連線
"%ADB%" devices | findstr /i "offline" >nul
if not errorlevel 1 (
    echo [Warning] Device is offline! Restarting ADB server...
    "%ADB%" kill-server
    timeout /t 2 >nul
    "%ADB%" start-server
    "%ADB%" connect 127.0.0.1:5555 >nul 2>&1
)

echo Waiting for emulator to be ready...
"%ADB%" -s %DEVICE% wait-for-device

:: 3. 產生自動適應 Android 7 (32位元) 與 Android 9 (64位元) 的啟動腳本
(
echo APK=$(pm path com.r2studio.robotmon ^| cut -d: -f2^)
echo DIR=$(dirname $APK^)
echo pkill -f robotmon.Main
echo export LD_LIBRARY_PATH=/system/lib64:/system/lib:$DIR/lib:$DIR/lib/x86_64:$DIR/lib/x86:$DIR/lib/arm
echo export CLASSPATH=$APK
echo APP_PROC=/system/bin/app_process32
echo if [ -f /system/bin/app_process64 ] ^&^& [ -d "$DIR/lib/x86_64" ]; then APP_PROC=/system/bin/app_process64; fi
echo /system/bin/nohup $APP_PROC /system/bin com.r2studio.robotmon.Main ^>/dev/null 2^>^&1 ^&
echo /system/bin/nohup $APP_PROC /system/bin com.r2studio.robotmon.Main2 ^>/dev/null 2^>^&1 ^&
echo sleep 2
) > "%TEMP%\start_rm.sh"

:: 4. 轉成 Android LF 換行並推送執行
powershell -NoProfile -Command "[IO.File]::WriteAllText('%TEMP%\start_rm.sh', ([IO.File]::ReadAllText('%TEMP%\start_rm.sh') -replace \"`r`n\", \"`n\"))"
"%ADB%" -s %DEVICE% push "%TEMP%\start_rm.sh" /sdcard/start_rm.sh >nul

echo Starting Mobotmon Service...
"%ADB%" -s %DEVICE% shell "sh /sdcard/start_rm.sh"

echo --- Checking Service Process ---
"%ADB%" -s %DEVICE% shell "ps | grep app_process"

echo.
echo [Done] Please check Mobotmon status!
pause
