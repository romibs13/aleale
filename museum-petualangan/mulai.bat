@echo off
title Bekesah Sejarah
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js belum terpasang. Pasang dari https://nodejs.org lalu coba lagi. & pause & exit /b)
node server.js
pause
