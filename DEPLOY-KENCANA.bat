@echo off
title Deploy Kencana
cd /d "%~dp0"

echo ============================================================
echo   DEPLOY KENCANA  -  build + upload ke Niagahoster
echo   Progres tampil di jendela ini DAN di browser (auto-refresh)
echo ============================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0deploy-local.ps1" %*

echo.
echo ============================================================
echo   Selesai. Jendela ini boleh ditutup.
echo   Tekan tombol apa saja untuk menutup...
echo ============================================================
pause >nul
