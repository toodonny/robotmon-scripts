REM .\bin\adb connect emulator-5558
.\bin\adb -s emulator-5558 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.MergeDungeon/images
.\bin\adb -s emulator-5558 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.MergeDungeon/*.*
.\bin\adb -s emulator-5558 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.MergeDungeon/ggscript

.\bin\adb -s emulator-5558 push .\images  /sdcard/Download/Robotmon/scripts/com.donny.MergeDungeon/images
.\bin\adb -s emulator-5558 push .\lib  /sdcard/Download/Robotmon/scripts/com.donny.MergeDungeon/lib
.\bin\adb -s emulator-5558 push .\index.js  /sdcard/Download/Robotmon/scripts/com.donny.MergeDungeon/
.\bin\adb -s emulator-5558 push .\index.html  /sdcard/Download/Robotmon/scripts/com.donny.MergeDungeon/
.\bin\adb -s emulator-5558 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.MergeDungeon/index.zip

pause

REM pause
