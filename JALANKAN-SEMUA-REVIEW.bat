@echo off
title Kencana Indonesia - Review Launcher
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0run-all-review.ps1"
echo.
echo Review launcher telah berhenti.
pause
