#!/bin/bash
# Quick run script for AskTrack Backend (Mac/Linux)
# Use this if you've already set up the environment

echo "========================================"
echo "  AskTrack Backend - Quick Start"
echo "========================================"
echo ""
echo "Server will run on: http://localhost:3001"
echo "API Docs: http://localhost:3001/docs"
echo ""
echo "Press Ctrl+C to stop the server"
echo "========================================"
echo ""

# Check if venv exists
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found!"
    echo "Please run './start.sh' first to set up the environment."
    echo ""
    exit 1
fi

# Activate venv and start server
source venv/bin/activate
python -m uvicorn main:app --host 0.0.0.0 --port 3001 --reload

