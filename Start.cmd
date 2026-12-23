@echo off
rem Starts the game and opens it in your browser. Close this window to stop it. Needs Node.js.
cd /d "%~dp0"
where node >nul 2>nul || (echo This game needs Node.js from https://nodejs.org & pause & exit /b 1)
node server.mjs 4320 --open
pause
