@echo off
chcp 65001 >nul

set "ADB=.\bin\adb.exe"

:: 自動偵測目前系統背景執行中的 adb.exe 或 nox_adb.exe 路徑
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "(Get-Process adb,nox_adb -ErrorAction SilentlyContinue | Select-Object -First 1).Path"`) do (
    if not "%%i"=="" set "ADB=%%i"
)

echo 目前使用的 ADB 路徑: "%ADB%"

"%ADB%" -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/images
"%ADB%" -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/*.*
"%ADB%" -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/ggscript
"%ADB%" -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/vendor 2>nul

"%ADB%" -s emulator-5554 push .\images /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/images
"%ADB%" -s emulator-5554 push .\lib /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/lib
"%ADB%" -s emulator-5554 push .\lib /sdcard/Download/Robotmon/libs
"%ADB%" -s emulator-5554 push .\index.js /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/
"%ADB%" -s emulator-5554 push .\index.html /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/
"%ADB%" -s emulator-5554 push .\style.css /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/
"%ADB%" -s emulator-5554 push .\ui_core.js /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/
"%ADB%" -s emulator-5554 push .\vendor /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/vendor

"%ADB%" -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/index.zip

pause
