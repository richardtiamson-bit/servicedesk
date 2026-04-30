@echo off
echo Starting Service Desk System...
echo.
echo ========================================
echo Service Desk Portal Startup Script
echo ========================================
echo.
echo The system will start on:
echo - Local: http://localhost:5000
echo - Network: http://192.168.1.7:5000
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.
cd /d "%~dp0server"
node server.js
pause
