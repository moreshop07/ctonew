#!/bin/bash
# Script to test that both dev servers start successfully

set -e

echo "Testing backend server startup..."
cd /home/engine/project
pnpm dev:backend > /tmp/backend-test.log 2>&1 &
BACKEND_PID=$!

sleep 5

if kill -0 $BACKEND_PID 2>/dev/null; then
    echo "✓ Backend server started successfully"
    if curl -s http://localhost:4000/api/health > /dev/null; then
        echo "✓ Backend health check passed"
    fi
    kill $BACKEND_PID
else
    echo "✗ Backend server failed to start"
    cat /tmp/backend-test.log
    exit 1
fi

echo "Testing frontend server startup..."
pnpm dev:frontend > /tmp/frontend-test.log 2>&1 &
FRONTEND_PID=$!

sleep 10

if kill -0 $FRONTEND_PID 2>/dev/null; then
    echo "✓ Frontend server started successfully"
    kill $FRONTEND_PID
else
    echo "✗ Frontend server failed to start"
    cat /tmp/frontend-test.log
    exit 1
fi

echo "✓ All servers started successfully"
