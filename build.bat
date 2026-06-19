@echo off
REM Build verification script for EDC Flow App (Windows)

setlocal enabledelayedexpansion

echo ================================
echo EDC Flow App - Build Verification
echo ================================
echo.

REM Check Java
echo Checking Java installation...
java -version >nul 2>&1
if errorlevel 1 (
    echo X Java not found. Please install Java 21+
    exit /b 1
)
java -version
echo.

REM Check Node.js
echo Checking Node.js installation...
node -v >nul 2>&1
if errorlevel 1 (
    echo X Node.js not found. Please install Node.js 18+
    exit /b 1
)
node -v
npm -v
echo.

REM Build Backend
echo Building backend...
cd backend
call gradlew.bat clean build -x test
if errorlevel 1 (
    echo X Backend build failed
    exit /b 1
)
echo Backend build successful
echo.

REM Build Frontend
echo Building frontend...
cd ..\frontend
call npm install --legacy-peer-deps
if errorlevel 1 (
    echo X Frontend install failed
    exit /b 1
)
call npm run build
if errorlevel 1 (
    echo X Frontend build failed
    exit /b 1
)
echo Frontend build successful
echo.

echo ================================
echo Build verification complete!
echo ================================
echo.
echo To run the application:
echo.
echo Terminal 1 (Backend):
echo   cd backend
echo   gradlew.bat bootRun
echo.
echo Terminal 2 (Frontend):
echo   cd frontend
echo   npm run dev
echo.
echo Then open: http://localhost:5173

endlocal
