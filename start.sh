#!/usr/bin/env bash

# 如果系统装了 nvm，强制在此脚本级别应用 Node 20 环境，避免由于新终端 tab 没有切换 Node 版本导致 ??= 报错
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  export NVM_DIR="$HOME/.nvm"
  source "$NVM_DIR/nvm.sh"
  nvm use 20 > /dev/null 2>&1
fi

echo "✨ Starting ResuMagic Local Setup..."

# Start Backend
echo "--> Starting FastAPI Backend on :8000..."
cd backend
source venv/bin/activate
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

# Start Frontend
echo "--> Starting React Vite Frontend..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo "==========================================="
echo "✅ ResuMagic is running!"
echo "📡 Backend API: http://localhost:8000"
echo "🎨 Frontend UI: See Vite output above (usually http://localhost:5173)"
echo "⚠️ Press Ctrl+C to stop both services."
echo "==========================================="

# Cleanup hook on exit
trap "echo 'Shutting down services...'; kill $BACKEND_PID $FRONTEND_PID; exit" EXIT

wait
