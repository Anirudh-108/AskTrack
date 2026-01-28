@echo off
REM Start script for AskTrack Python Backend (Windows)

echo 🚀 Starting AskTrack Python Backend...

REM Check if virtual environment exists
if not exist "venv" (
    echo 📦 Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo ✨ Activating virtual environment...
call venv\Scripts\activate.bat

REM Install dependencies
echo 📥 Installing dependencies...
pip install -r requirements.txt

REM Create uploads directory
echo 📁 Creating uploads directory...
if not exist "uploads" mkdir uploads

REM Check for .env file
if not exist ".env" (
    echo ⚠️  .env file not found, creating from .env.example...
    copy .env.example .env
    echo 📝 Please edit .env file and add your API keys if needed
)

REM Start server
echo 🎉 Starting FastAPI server...
python main.py

pause

