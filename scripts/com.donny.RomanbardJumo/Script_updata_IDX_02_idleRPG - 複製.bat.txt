REM .\bin\adb connect emulator-5554
.\bin\adb -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/images
.\bin\adb -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/*.*
.\bin\adb -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/ggscript

.\bin\adb -s emulator-5554 push .\images  /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/images
.\bin\adb -s emulator-5554 push .\lib  /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/lib
.\bin\adb -s emulator-5554 push .\lib  /sdcard/Download/Robotmon/libs
.\bin\adb -s emulator-5554 push .\index.js  /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/
.\bin\adb -s emulator-5554 push .\index.html  /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/
.\bin\adb -s emulator-5554 push .\style.css  /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/
.\bin\adb -s emulator-5554 push .\ui_core.js  /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/
.\bin\adb -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.RomanbardJumo/index.zip

pause
