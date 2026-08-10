@echo off
title Dream Installer
echo.
echo   DREAM / Windows installer
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "irm 'https://raw.githubusercontent.com/kramzzzy/I-got-dream/main/install.ps1' | iex"
if errorlevel 1 (
  echo.
  echo Installation failed. Check the message above, then try again.
  pause
  exit /b 1
)
echo.
pause
