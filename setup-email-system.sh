#!/bin/bash

# Setup script untuk API Send Mail System
# Script ini akan menjalankan migration dan setup awal

echo "🚀 Setting up API Send Mail System..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from environment.example..."
    cp environment.example .env
    echo "⚠️  Please update .env file with your configuration before running the system"
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Run database migrations
echo "🗄️  Running database migrations..."
npm run migrate

# Check if migration was successful
if [ $? -eq 0 ]; then
    echo "✅ Database migrations completed successfully"
else
    echo "❌ Database migrations failed. Please check your database configuration."
    exit 1
fi

# Create logs directory if it doesn't exist
if [ ! -d "logs" ]; then
    echo "📁 Creating logs directory..."
    mkdir -p logs
fi

# Create email logs directory
if [ ! -d "logs/email" ]; then
    echo "📁 Creating email logs directory..."
    mkdir -p logs/email
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Update .env file with your email and RabbitMQ configuration"
echo "2. Start RabbitMQ server"
echo "3. Start the API server: npm run dev"
echo "4. Start the email consumer: npm run email:consumer"
echo ""
echo "📚 For more information, see:"
echo "- README_EMAIL_SYSTEM.md"
echo "- docs/EMAIL_SYSTEM.md"
echo "- examples/emailClient.js"
echo ""
echo "🧪 Test the system:"
echo "npm run email:consumer:test"
