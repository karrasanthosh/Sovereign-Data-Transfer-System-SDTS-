#!/bin/bash
# Build verification script for EDC Flow App

set -e

echo "================================"
echo "EDC Flow App - Build Verification"
echo "================================"
echo ""

# Check Java
echo "✓ Checking Java installation..."
if ! command -v java &> /dev/null; then
    echo "✗ Java not found. Please install Java 21+"
    exit 1
fi
java -version
echo ""

# Check Node.js
echo "✓ Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "✗ Node.js not found. Please install Node.js 18+"
    exit 1
fi
node -v && npm -v
echo ""

# Build Backend
echo "✓ Building backend..."
cd backend
./gradlew clean build -x test
echo "✓ Backend build successful"
echo ""

# Build Frontend
echo "✓ Building frontend..."
cd ../frontend
npm install --legacy-peer-deps
npm run build
echo "✓ Frontend build successful"
echo ""

echo "================================"
echo "✓ All builds successful!"
echo "================================"
echo ""
echo "To run the application:"
echo ""
echo "Terminal 1 (Backend):"
echo "  cd backend"
echo "  ./gradlew bootRun"
echo ""
echo "Terminal 2 (Frontend):"
echo "  cd frontend"
echo "  npm run dev"
echo ""
echo "Then open: http://localhost:5173"
