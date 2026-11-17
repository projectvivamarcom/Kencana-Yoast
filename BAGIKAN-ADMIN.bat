@echo off
title Bagikan Halaman Admin Kencana ke Laptop Lain
echo ========================================================
echo   Membuka Akses Admin Kencana ke Laptop/Perangkat Lain
echo ========================================================
echo.
echo [1] Akses Jaringan Lokal (Satu Wi-Fi/LAN):
echo     http://10.50.20.161:5173/admin/
echo.
echo [2] Membuka Link Publik Otomatis via Cloudflare Tunnel...
echo     (Tunggu beberapa detik sampai muncul link .trycloudflare.com)
echo.
"C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel --url http://localhost:5173
pause
