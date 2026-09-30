@echo off
title Kencana Admin Panel Review - Cloudflare Tunnel
echo ========================================================
echo   KENCANA ADMIN PANEL - SHARE LINK REVIEW (CLOUDFLARE)
echo ========================================================
echo.
echo Pastikan Admin Panel (port 5173) dan Laravel API (port 8080) sedang aktif.
echo Sedang menyiapkan link HTTPS publik aman dari Cloudflare...
echo.
echo (PERHATIAN: Salin link https://xxx.trycloudflare.com yang muncul di bawah
echo  dan bagikan ke tim kerja Anda untuk review.
echo  Tekan Ctrl + C atau tutup jendela ini jika sesi review sudah selesai).
echo.
echo ========================================================
echo.

set CLOUDFLARED="C:\Program Files (x86)\cloudflared\cloudflared.exe"
if exist %CLOUDFLARED% (
    %CLOUDFLARED% tunnel --url http://localhost:5173 --http-host-header localhost:5173
) else (
    cloudflared tunnel --url http://localhost:5173 --http-host-header localhost:5173
)

pause
