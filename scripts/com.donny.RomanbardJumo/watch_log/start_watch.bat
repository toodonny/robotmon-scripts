@echo off
chcp 65001 >nul

:: 加上 start "" 強制開啟獨立外部視窗執行，執行完立刻關閉原本的觸發視窗
start "start_watch" powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0watch_log.ps1"
