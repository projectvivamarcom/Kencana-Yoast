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

echo.
echo ============================================================
echo   Selesai. Jendela ini boleh ditutup.
echo   Tekan tombol apa saja untuk menutup...
echo ============================================================
pause >nul
exit /b 0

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
echo       SSH_USERNAME=uu1319885
echo   (SSH_KEY_PATH sudah menunjuk ke deploy_key, biasanya tidak perlu diubah)
echo.
echo   Simpan (Ctrl+S), tutup Notepad, lalu klik 2x lagi DEPLOY-KENCANA.bat
echo.
copy /y ".env.deploy.example" ".env.deploy.local" >nul
notepad ".env.deploy.local"
echo.
pause >nul
exit /b 1
