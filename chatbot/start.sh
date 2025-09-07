#!/bin/bash

# Conversational AI Chatbot Startup Script

echo "🚀 Starting Conversational AI Chatbot Application"
echo "================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js (v16 or higher) first."
    exit 1
fi

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is not running. Please start MongoDB first:"
    echo "   brew services start mongodb-community (macOS)"
    echo "   sudo systemctl start mongod (Linux)"
    echo "   net start MongoDB (Windows)"
    echo ""
    echo "Continuing anyway... (MongoDB will be required for full functionality)"
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp env.example .env
    echo "✅ .env file created. Please update it with your configuration."
    echo ""
fi

# Install backend dependencies
echo "📦 Installing backend dependencies..."
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd client
npm install
cd ..

# Initialize database
echo "🗄️  Initializing database..."
node scripts/init-db.js

# Create uploads directory
echo "📁 Creating uploads directory..."
mkdir -p uploads/documents

echo ""
echo "✅ Setup completed successfully!"
echo ""
echo "To start the application:"
echo "1. Backend:  npm start (runs on http://localhost:5000)"
echo "2. Frontend: cd client && npm start (runs on http://localhost:3000)"
echo ""
echo "Or run both simultaneously:"
echo "   npm run dev"
echo ""
echo "📚 For more information, see README.md"
