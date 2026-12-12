@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to run Substrate.
  echo Install the current Node.js LTS release from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)
if not exist "node_modules\vite\bin\vite.js" (
  echo Installing Substrate dependencies...
  call npm install
  if errorlevel 1 (
    echo Dependency installation failed.
    pause
    exit /b 1
  )
)
start "" cmd /c "timeout /t 2 /nobreak ^>nul ^& start http://127.0.0.1:4173/"
call npm run dev -- --host 127.0.0.1 --port 4173 --strictPort
if errorlevel 1 (
  echo Substrate could not start. Check whether port 4173 is already in use.
  pause
)