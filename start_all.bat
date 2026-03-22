@echo off
title CityPoster SaaS Launcher
echo.
echo  =========================================
echo   CityPoster SaaS - Starting All Services
echo  =========================================
echo.
echo  Backend will run at: http://localhost:8000
echo  Frontend will run at: http://localhost:3000
echo.
echo  Killing existing Node/Python processes on these ports...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8000" ^| find "LISTENING"') do taskkill /f /pid %%a 2>nul
for /f "tokens=5" %%a in ('netstat -aon ^| find ":3000" ^| find "LISTENING"') do taskkill /f /pid %%a 2>nul

echo  Starting backend in a new window...
start "CityPoster Backend" cmd /k "%~dp0start_backend.bat"
timeout /t 4 /nobreak >nul
echo  Starting frontend in a new window...
start "CityPoster Frontend" cmd /k "%~dp0start_frontend.bat"
echo.
echo  Done! Both services are starting.
echo  Open http://localhost:3000 in your browser.
echo.
pause
