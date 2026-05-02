#!/bin/bash

# Function to kill background processes on exit
cleanup() {
    echo "Stopping servers..."
    kill $(jobs -p)
    exit
}

trap cleanup SIGINT SIGTERM

echo "Starting Laravel Backend..."
cd backend
php artisan serve &
BACKEND_PID=$!
cd ..

echo "Starting Vite Frontend on port 3003..."
npm run dev

# Wait for background processes to finish (though npm run dev will usually hold the terminal)
wait
