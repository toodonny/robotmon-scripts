@echo off
chcp 65001 >nul
title Robotmon 即時 Log 監控

:: 透過 -ExecutionPolicy Bypass 直接繞過權限限制，並執行同資料夾下的 watch_log.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0watch_log.ps1"

:: 若腳本意外中斷或按下 Ctrl+C 後，停留在視窗讓你看錯誤訊息
pause
 