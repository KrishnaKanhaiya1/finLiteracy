@echo off
REM NaviMoney Quick Start Script for Windows

echo.
echo 🚀 NaviMoney - Quick Start Setup
echo ==================================
echo.

REM Check if Node.js is installed
where /q node
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 18+
    echo Visit: https://nodejs.org
    exit /b 1
)

REM Create .env if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file...
    copy .env.example .env
    echo ⚠️  Please edit .env and add your OpenAI API key
    echo 📄 .env created. Edit it before continuing.
    exit /b 0
)

echo 📦 Installing dependencies...
echo.

echo → Backend...
cd backend
call npm install
cd ..

echo.
echo → Frontend...
cd frontend
call npm install
cd ..

echo.
echo ✅ Dependencies installed!
echo.
echo 🗄️  Running database migrations...
cd backend
call npm run db:migrate
call npm run seed
cd ..

echo.
echo 🎉 Setup complete!
echo.
echo To start the application:
echo.
echo Option 1: Individual services
echo   PowerShell 1: cd backend ; npm run dev
echo   PowerShell 2: cd frontend ; npm run dev
echo.
echo Option 2: Docker (if installed)
echo   docker-compose up -d
echo.
echo Access the app:
echo   Frontend: http://localhost:3000
echo   API: http://localhost:5000/api
echo.
echo Demo credentials:
echo   Email: demo@navimoney.app
echo   Password: demo123456
