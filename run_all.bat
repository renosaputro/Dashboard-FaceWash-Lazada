@echo off
title FaceWashPulse - Launcher
cd /d "%~dp0"

echo ==================================================
echo   FaceWashPulse - Menjalankan Backend & Frontend
echo ==================================================

echo [1/2] Menjalankan FastAPI Backend (http://localhost:8000)...
if exist ".venv\Scripts\python.exe" (
    start "FaceWashPulse Backend" /min cmd /k "cd /d ""%~dp0"" && .venv\Scripts\python.exe backend\main.py"
) else (
    start "FaceWashPulse Backend" /min cmd /k "cd /d ""%~dp0"" && python backend\main.py"
)

echo [2/2] Menjalankan Web Dinamis Next.js (http://localhost:3000)...
timeout /t 2 /nobreak >nul
start "" "http://localhost:3000"

cd /d "%~dp0frontend"
if exist ".next\BUILD_ID" (
    call npm run start
) else (
    call npm run dev
)
pause
