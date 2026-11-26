REM .\bin\adb connect 127.0.0.1:5555
.\bin\adb -s 127.0.0.1:5555 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.coinforfriend/images
.\bin\adb -s 127.0.0.1:5555 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.coinforfriend/*.*
.\bin\adb -s 127.0.0.1:5555 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.coinforfriend/ggscript

.\bin\adb -s 127.0.0.1:5555 push .\images  /sdcard/Download/Robotmon/scripts/com.donny.coinforfriend/images
.\bin\adb -s 127.0.0.1:5555 push .\lib  /sdcard/Download/Robotmon/scripts/com.donny.coinforfriend/lib
.\bin\adb -s 127.0.0.1:5555 push .\index.js  /sdcard/Download/Robotmon/scripts/com.donny.coinforfriend/
.\bin\adb -s 127.0.0.1:5555 push .\index.html  /sdcard/Download/Robotmon/scripts/com.donny.coinforfriend/
.\bin\adb -s 127.0.0.1:5555 shell rm -r /sdcard/Download/Robotmon/scripts/com.donny.coinforfriend/index.zip

pause

REM pause
