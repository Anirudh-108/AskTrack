@echo off
REM Quick run script for AskTrack Backend (Windows)
REM Use this if you've already set up the environment

cls
echo ========================================
echo   AskTrack Backend - Quick Start
echo ========================================
echo.
echo Server will run on: http://localhost:3001
echo API Docs: http://localhost:3001/docs
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

REM Check if venv exists
if not exist "venv" (
    echo ❌ Virtual environment not found!
    echo Please run 'start.bat' first to set up the environment.
    echo.
    pause
    exit /b 1
)

REM Activate venv and start server
call venv\Scripts\activate.bat
python -m uvicorn main:app --host 0.0.0.0 --port 3001 --reload

pause

