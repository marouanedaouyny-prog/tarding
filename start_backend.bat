@echo off
title CityPoster Backend
cd /d "%~dp0backend"
echo Starting CityPoster Backend...
echo.

REM Try venv first
if exist venv_312\Scripts\activate.bat (
    call venv_312\Scripts\activate
    echo [OK] Activated venv_312
) else if exist venv_linux\bin\activate (
    call venv_linux\bin\activate
    echo [OK] Activated venv_linux
) else (
    echo [INFO] No venv_312 found. Using global python or you can run: python -m venv venv_312
)

echo Installing/checking dependencies...
pip install -r requirements.txt --quiet

echo Checking for hanging processes on port 8000...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8000" ^| find "LISTENING"') do taskkill /f /pid %%a 2>nul

echo.
echo [START] Backend running at http://localhost:8000
echo [DOCS]  API docs at http://localhost:8000/docs
echo.
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
pause
