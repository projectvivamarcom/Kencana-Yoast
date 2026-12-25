@echo off
title Deploy Kencana
cd /d "%~dp0"

if not exist ".env.deploy.local" goto :noenv

echo ============================================================
echo   DEPLOY KENCANA  -  build + upload ke Niagahoster
echo   Progres tampil di jendela ini DAN di browser (auto-refresh)
echo ============================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0deploy-local.ps1" %*
set "DEPLOY_RC=%ERRORLEVEL%"

if not "%DEPLOY_RC%"=="0" goto :deployfail

echo.
echo ============================================================
echo   Deploy selesai. Masuk mode AUTO-DEPLOY.
echo   Setiap 15 detik cek origin/main. Kalau ada commit baru,
echo   deploy jalan sendiri tanpa perlu klik file ini lagi.
echo   Biarkan jendela ini terbuka. Ctrl+C untuk berhenti.
echo ============================================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0auto-deploy.ps1" -NoOpen

echo.
echo ============================================================
echo   Auto-deploy berhenti. Jendela ini boleh ditutup.
echo   Tekan tombol apa saja untuk menutup...
echo ============================================================
pause >nul
exit /b 0

:deployfail
echo.
echo ============================================================
echo   Deploy GAGAL (kode %DEPLOY_RC%). Auto-deploy TIDAK dijalankan.
echo   Perbaiki error lalu klik 2x DEPLOY-KENCANA.bat lagi.
echo   Tekan tombol apa saja untuk menutup...
echo ============================================================
pause >nul
exit /b %DEPLOY_RC%

:noenv
echo ============================================================
echo   .env.deploy.local BELUM ADA
echo ============================================================
echo.
echo   File itu isinya kredensial SSH (cukup dibuat SEKALI).
echo   Sekarang dibuatkan dari .env.deploy.example lalu dibuka di Notepad.
echo.
echo   Isi 3 baris ini sesuai hPanel Niagahoster -^> SSH Access:
echo       SSH_HOST=46.17.173.77
echo       SSH_PORT=65002
echo       SSH_USERNAME=u1319885
echo   (SSH_KEY_PATH sudah menunjuk ke deploy_key, biasanya tidak perlu diubah)
echo.
echo   Simpan (Ctrl+S), tutup Notepad, lalu klik 2x lagi DEPLOY-KENCANA.bat
echo.
copy /y ".env.deploy.example" ".env.deploy.local" >nul
notepad ".env.deploy.local"
echo.
pause >nul
exit /b 1
