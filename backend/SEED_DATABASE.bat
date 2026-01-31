@echo off
echo Waiting for server to be ready...
timeout /t 3 /nobreak > nul

echo.
echo ═══════════════════════════════════════════════════════════════
echo    SEEDING DATABASE WITH 10 TEST USERS
echo ═══════════════════════════════════════════════════════════════
echo.

curl -X POST http://localhost:5000/api/seed -H "Content-Type: application/json"

echo.
echo.
echo ═══════════════════════════════════════════════════════════════
echo    SEEDING COMPLETE - CHECK OUTPUT ABOVE
echo ═══════════════════════════════════════════════════════════════
echo.
pause
