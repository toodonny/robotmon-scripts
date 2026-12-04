@echo off
chcp 65001 >nul
start "Robotmon 看門狗監控 無定時重啟" powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0watch_log_watchdog2.ps1"
