@echo off
title Auto Deploy Kencana
cd /d "%~dp0"

if not exist ".env.deploy.local" (
  echo .env.deploy.local belum ada - jalankan DEPLOY-KENCANA.bat dulu.
  pause
  exit /b 1
)

echo ============================================================
echo   AUTO DEPLOY KENCANA
echo   Cek origin/main otomatis, deploy jalan sendiri saat ada commit baru.
echo   Halaman status: logs\deploy\latest-status.html (auto-refresh)
echo   Biarkan jendela ini terbuka. Ctrl+C untuk berhenti.
echo ============================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0auto-deploy.ps1" %*

echo.
echo Auto-deploy berhenti. Tekan tombol apa saja untuk menutup...
pause >nul
exit /b 0
