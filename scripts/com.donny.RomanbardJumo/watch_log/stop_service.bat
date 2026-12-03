@echo off
title Stop Mobotmon Service

set "ADB=.\bin\adb.exe"
set "DEVICE=emulator-5554"

for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "(Get-Process adb,nox_adb -ErrorAction SilentlyContinue | Select-Object -First 1).Path"`) do (
    if not "%%i"=="" set "ADB=%%i"
)

echo Using ADB: "%ADB%"
echo Stopping Mobotmon Service (Main ^& Main2)...

"%ADB%" -s %DEVICE% shell "pkill -f robotmon.Main"

echo.
echo [Done] Mobotmon Service is now OFF!
pause
