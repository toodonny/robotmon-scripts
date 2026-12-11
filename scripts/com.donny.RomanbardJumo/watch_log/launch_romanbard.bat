@echo off
chcp 65001 >nul
start "動作監聽器" powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0launch_romanbard.ps1"
