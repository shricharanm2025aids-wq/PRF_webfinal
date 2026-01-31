@echo off
cd /d "%~dp0"
set SKIP_DATABASE=true
echo Starting PRF Technology Backend Server...
echo.
npm run dev:no-db
pause
