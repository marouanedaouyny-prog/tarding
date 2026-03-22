@echo off
title CityPoster Frontend
cd /d "%~dp0frontend"
echo Starting CityPoster Frontend...
echo Checking for hanging processes on port 3000...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":3000" ^| find "LISTENING"') do taskkill /f /pid %%a 2>nul
echo.
echo [START] Frontend at http://localhost:3000
echo.
npm run dev
pause
