@echo off
echo ===================================================
echo   Starting Nifty Live Stock Tracker (Backend & Frontend)
echo ===================================================
echo.

echo Starting FastAPI Backend Server on port 8000...
start "Nifty Backend API" cmd /k "cd /d %~dp0backend && .\venv\Scripts\activate.bat && python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

echo Starting React Vite Frontend Server on port 3000...
start "Nifty Frontend React" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ===================================================
echo   Both servers launched successfully!
echo   Frontend URL: http://localhost:3000
echo   Backend URL:  http://localhost:8000
echo ===================================================
pause
