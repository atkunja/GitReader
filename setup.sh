#!/bin/bash

# BranchFlow - Quick Setup Script
# Run this to get started in under 2 minutes

set -e

echo "🎮 BRANCHFLOW - QUICK SETUP"
echo "================================"
echo ""

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+ first."
    echo "   Download: https://nodejs.org"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# Initialize database
echo "🗄️ Initializing database..."
npm run db:init
echo "✅ Database initialized"
echo ""

# Check for .env file
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env with your credentials:"
    echo "   1. GitHub OAuth (create at https://github.com/settings/developers)"
    echo "   2. Groq API Key (get at https://console.groq.com)"
    echo "   3. Generate session secret: openssl rand -base64 32"
    echo ""
    echo "📖 See README.md for detailed instructions"
    echo ""
else
    echo "✅ .env file already exists"
    echo ""
fi

# Check if environment variables are set
if grep -q "your_github_client_id_here" .env 2>/dev/null; then
    echo "⚠️  WARNING: .env still has placeholder values"
    echo "   Please edit .env before running the app"
    echo ""
else
    echo "✅ .env appears to be configured"
    echo ""
fi

echo "================================"
echo "🚀 SETUP COMPLETE!"
echo ""
echo "Next steps:"
echo "  1. Edit .env with your credentials (if not done)"
echo "  2. Run: npm run dev"
echo "  3. Visit: http://localhost:3000"
echo ""
echo "📚 Documentation:"
echo "  - README.md - Full guide"
echo "  - DEPLOYMENT.md - Deploy to production"
echo "  - DEMO_SCRIPT.md - Hackathon pitch"
echo ""
echo "Let's make Git legendary! 🎮"
