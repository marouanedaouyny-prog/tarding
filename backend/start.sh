#!/bin/bash
# Activate virtual environment and start the FastAPI server

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Virtual environment not found. Creating one..."
    python -m venv venv
fi

# Activate virtual environment
source venv/Scripts/activate

# Install dependencies if needed
pip install -r requirements.txt 2>/dev/null || echo "No requirements.txt found or already installed"

# Start the server
echo "Starting CityPoster backend server..."
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload