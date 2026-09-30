@echo off
title Kencana Admin Panel Review - Share Link
echo ========================================================
echo   KENCANA ADMIN PANEL - SHARE LINK REVIEW (TETAP / PERMANEN)
echo ========================================================
echo.
echo Pastikan Admin Panel (port 5173) dan Laravel API (port 8080) aktif.
echo.
echo Pilihan Link:
echo   [1] Link Tetap Permanen (https://kencana-admin.loca.lt)
echo   [2] Link Cepat Cloudflare (https://xxx.trycloudflare.com)
echo.
set /p opt="Pilihan Anda [1 / 2, default 1]: "
if "%opt%"=="" set opt=1

if "%opt%"=="1" (
    echo.
    echo ========================================================
    echo Link Tetap Admin: https://kencana-admin.loca.lt
    echo (Jika diminta Tunnel Password saat pertama buka, masukkan: 36.78.141.70)
    echo ========================================================
    echo.
    npx --yes localtunnel --port 5173 --subdomain kencana-admin
) else (
    echo.
    echo Menjalankan Cloudflare Tunnel...
    set CLOUDFLARED="C:\Program Files (x86)\cloudflared\cloudflared.exe"
    if exist %CLOUDFLARED% (
        %CLOUDFLARED% tunnel --url http://localhost:5173 --http-host-header localhost:5173
    ) else (
        cloudflared tunnel --url http://localhost:5173 --http-host-header localhost:5173
    )
)

pause
