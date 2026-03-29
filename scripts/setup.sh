#!/bin/bash

# NaviMoney Quick Start Script
set -e

echo "🚀 NaviMoney - Quick Start Setup"
echo "================================="

# Check prerequisites
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm"
    exit 1
fi

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please edit .env and add your OpenAI API key"
    echo "📄 .env created. Edit it before continuing."
    exit 0
fi

echo "📦 Installing dependencies..."
echo ""

echo "→ Backend..."
cd backend
npm install
cd ..

echo ""
echo "→ Frontend..."
cd frontend
npm install
cd ..

echo ""
echo "✅ Dependencies installed!"
echo ""
echo "🗄️  Running database migrations..."
cd backend
npm run db:migrate
npm run seed
cd ..

echo ""
echo "🎉 Setup complete!"
echo ""
echo "To start the application:"
echo ""
echo "Option 1: Individual services"
echo "  Terminal 1: cd backend && npm run dev"
echo "  Terminal 2: cd frontend && npm run dev"
echo ""
echo "Option 2: Docker (if installed)"
echo " docker-compose up -d"
echo ""
echo "Access the app:"
echo "  Frontend: http://localhost:3000"
echo "  API: http://localhost:5000/api"
echo ""
echo "Demo credentials:"
echo "  Email: demo@navimoney.app"
echo "  Password: demo123456"
