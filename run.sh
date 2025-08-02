#!/bin/bash

# Personal Finance Tracker - Development Setup Script
# This script sets up and runs both backend and frontend servers

echo "🚀 Starting Personal Finance Tracker Development Environment..."

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8+ first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Backend Setup
echo "🔧 Setting up backend..."

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "📦 Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "🔌 Activating virtual environment..."
source venv/bin/activate

# Install backend dependencies
echo "📦 Installing backend dependencies..."
pip install -r requirements.txt

echo "Starting FastAPI server on http://localhost:6000"
echo "API documentation available at http://localhost:6000/docs"
uvicorn main:app --reload --host 0.0.0.0 --port 6000 &
BACKEND_PID=$!

# Frontend Setup
echo "🔧 Setting up frontend..."

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
npm install

echo "Starting React development server on http://localhost:3000"
npm start &
FRONTEND_PID=$!

echo "✅ Both servers are starting up..."
echo "📊 Backend API: http://localhost:6000"
echo "📊 API Docs: http://localhost:6000/docs"
echo "🌐 Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Servers stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Wait for both processes
wait 