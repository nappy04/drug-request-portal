@echo off
cd /d "%~dp0"
if not exist .env.local (
  copy .env.example .env.local >nul
  echo Created .env.local. Please edit it and enter the existing Supabase URL and publishable key.
  notepad .env.local
)
if not exist node_modules (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 pause & exit /b 1
)
echo Starting Drug Request Portal...
call npm run dev
pause
