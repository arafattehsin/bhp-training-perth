@echo off
setlocal
title Night shift crew bus
powershell.exe -NoLogo -NoProfile -File "%~dp0Start-Exercise.ps1"
if errorlevel 1 (
    pause
    exit /b 1
)
