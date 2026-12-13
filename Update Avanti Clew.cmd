@echo off
setlocal
cd /d "%~dp0" || exit /b 1
(
  node update.js
  if errorlevel 1 (
    echo Update stopped. Read the message above before retrying.
    pause
    exit /b 1
  )
  exit /b 0
)
