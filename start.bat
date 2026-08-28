@echo off
echo Starting LawGPT...

echo Reading .env into variables...
for /f "usebackq eol=# tokens=1,2 delims==" %%i in (".env") do (
    set "%%i=%%~j"
)

echo Starting Backend (FastAPI)...
start "LawGPT Backend" cmd /c "cd backend && ..\.venv\Scripts\python.exe main.py"

echo Starting Frontend (Vite)...
start "LawGPT Frontend" cmd /c "npm run dev"

echo Services are launching in separate windows.
echo Frontend will be available at http://localhost:3000
echo Backend API will be available at http://localhost:8000
