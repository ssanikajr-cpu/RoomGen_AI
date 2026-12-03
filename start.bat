@echo off
setlocal
set "PROJECT_DIR=%~dp0"

if not exist "%PROJECT_DIR%backend\.env" (
  echo Missing backend\.env. Copy backend\.env.example to backend\.env and add your OpenRouter key.
  pause
  exit /b 1
)

start "RoomGen AI Backend" cmd /k "cd /d ""%PROJECT_DIR%backend"" && npm start"
start "RoomGen AI Frontend" cmd /k "cd /d ""%PROJECT_DIR%frontend"" && npm run dev -- --host 127.0.0.1"
timeout /t 3 /nobreak >nul
start "" "http://127.0.0.1:5173"
