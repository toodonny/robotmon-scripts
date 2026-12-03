@echo off
chcp 65001 >nul
start "Robotmon 看門狗監控" powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0watch_log_watchdog.ps1"
