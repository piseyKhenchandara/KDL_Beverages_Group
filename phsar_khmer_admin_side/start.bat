@echo off
echo Starting Phsar Khmer Admin...
echo.

start "Flask Backend" cmd /k "python server.py"
timeout /t 3 /nobreak >nul

start "Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo ========================================
echo.
echo Open http://localhost:5173 in your browser
echo Click "Export Excel" to download with charts!
pause
