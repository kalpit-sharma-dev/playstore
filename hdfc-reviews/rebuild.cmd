@echo off
REM Windows helper — double-click or run from Command Prompt / PowerShell
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install from https://nodejs.org then retry.
  exit /b 1
)
if not exist "node_modules\" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 exit /b 1
)
node rebuild.mjs %*
exit /b %ERRORLEVEL%
