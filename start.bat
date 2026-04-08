@echo off
echo Starting Banking Audit System...

:: Start Backend
echo Starting Backend...
cd /d "%~dp0server"
start "Backend Server" cmd /c "npm.cmd run dev"

:: Start Frontend
echo Starting Frontend...
cd /d "%~dp0client"
start "Frontend Client" cmd /c "npm.cmd run dev"

:: Wait for frontend to be ready (approximate)
echo Waiting for servers to start...
timeout /t 5 /nobreak > nul

:: Open Browser
echo Opening Browser...
start http://localhost:5173

echo.
echo Both servers are starting in separate windows.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:5000
echo.
pause
