REM .\bin\adb connect emulator-5554
.\bin\adb -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.lightaway/images
.\bin\adb -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.lightaway/*.*
.\bin\adb -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.lightaway/ggscript

.\bin\adb -s emulator-5554 push .\images  /sdcard/Download/Robotmon/scripts/com.donny.lightaway/images
.\bin\adb -s emulator-5554 push .\index.js  /sdcard/Download/Robotmon/scripts/com.donny.lightaway/
.\bin\adb -s emulator-5554 push .\index.html  /sdcard/Download/Robotmon/scripts/com.donny.lightaway/
.\bin\adb -s emulator-5554 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.lightaway/index.zip

REM pause
