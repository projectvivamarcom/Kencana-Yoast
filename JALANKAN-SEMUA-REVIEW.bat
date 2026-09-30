@echo off
title Kencana Indonesia - Review Launcher
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0run-all-review.ps1"
if %errorlevel% neq 0 (
    echo.
    echo Ada kendala saat menjalankan script.
    pause
)
