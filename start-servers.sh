#!/bin/bash

# Inventory Management System - Start Servers Script

echo "Starting Inventory Management System..."

# Function to cleanup on exit
cleanup() {
    echo "Stopping servers..."
    pkill -f "python.*manage.py runserver" 2>/dev/null || true
    pkill -f "vite" 2>/dev/null || true
    exit 0
}

# Set up trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Start Django backend server
echo "Starting Django backend server on port 8002..."
cd backend
source env/bin/activate
python manage.py runserver 8002 &
BACKEND_PID=$!
cd ..

# Start React frontend server
echo "Starting React frontend server on port 5173..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "=========================================="
echo "Inventory Management System is running!"
echo "=========================================="
echo "Backend API:  http://localhost:8002"
echo "Frontend App: http://localhost:5173"
echo "Admin Panel:  http://localhost:8002/admin"
echo ""
echo "Press Ctrl+C to stop all servers"
echo "=========================================="

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID 