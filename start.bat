@echo off
chcp 65001 > nul
title Hán Ngữ Studio - Học Tiếng Trung
cd /d "C:\tiengtrung"
echo ====================================================
echo   Hán Ngữ Studio - Đang khởi động tại cổng 3456...
echo   Truy cập: http://localhost:3456
echo ====================================================
start "" "http://localhost:3456"
node --no-warnings server.js
pause
