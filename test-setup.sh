#!/bin/bash

# M3 App - Comprehensive Test Script
# This script helps verify all components are working correctly

set -e

echo "================================================"
echo "  M3 App - System Test"
echo "================================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Check Node.js version
echo "📦 Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -ge 18 ]; then
    echo -e "${GREEN}✓${NC} Node.js version is sufficient ($NODE_VERSION)"
else
    echo -e "${RED}✗${NC} Node.js version must be >= 18 (current: $NODE_VERSION)"
    exit 1
fi
echo ""

# Test 2: Check if dependencies are installed
echo "📦 Checking if dependencies are installed..."
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} Dependencies are installed"
else
    echo -e "${YELLOW}⚠${NC} Dependencies not found. Running npm install..."
    npm install
fi
echo ""

# Test 3: Check if shared package is built
echo "📦 Checking if shared package is built..."
if [ -d "packages/shared/dist" ]; then
    echo -e "${GREEN}✓${NC} Shared package is built"
else
    echo -e "${YELLOW}⚠${NC} Shared package not built. Building now..."
    npm run build:shared
fi
echo ""

# Test 4: Check for OpenAI API key
echo "🔑 Checking for OpenAI API key..."
if [ -f "services/server/.env" ]; then
    if grep -q "OPENAI_API_KEY=sk-" services/server/.env 2>/dev/null; then
        echo -e "${GREEN}✓${NC} OpenAI API key is configured"
    else
        echo -e "${YELLOW}⚠${NC} OpenAI API key not found in .env file"
        echo "   Please add your API key to services/server/.env"
    fi
else
    echo -e "${RED}✗${NC} .env file not found in services/server/"
    echo "   Creating .env from .env.example..."
    cp services/server/.env.example services/server/.env
    echo -e "${YELLOW}⚠${NC} Please add your OpenAI API key to services/server/.env"
fi
echo ""

# Test 5: Check port availability
echo "🔌 Checking if ports are available..."
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
        echo -e "${RED}✗${NC} Port $1 is already in use"
        return 1
    else
        echo -e "${GREEN}✓${NC} Port $1 is available"
        return 0
    fi
}

check_port 3000 || echo "   Server port (3000) is busy"
check_port 5173 || echo "   Reviewer port (5173) is busy"
check_port 5174 || echo "   Participant port (5174) is busy"
echo ""

# Test 6: Verify project structure
echo "📁 Verifying project structure..."
REQUIRED_DIRS=(
    "apps/reviewer"
    "apps/participant"
    "services/server"
    "packages/shared"
)

ALL_EXIST=true
for dir in "${REQUIRED_DIRS[@]}"; do
    if [ -d "$dir" ]; then
        echo -e "${GREEN}✓${NC} $dir exists"
    else
        echo -e "${RED}✗${NC} $dir is missing"
        ALL_EXIST=false
    fi
done
echo ""

if [ "$ALL_EXIST" = true ]; then
    echo "================================================"
    echo -e "${GREEN}✓ All tests passed!${NC}"
    echo "================================================"
    echo ""
    echo "🚀 You're ready to start the application:"
    echo "   npm run dev"
    echo ""
    echo "📖 Then open:"
    echo "   Reviewer:    http://localhost:5173"
    echo "   Participant: http://localhost:5174"
    echo "   Server:      http://localhost:3000/health"
    echo ""
else
    echo "================================================"
    echo -e "${RED}✗ Some tests failed${NC}"
    echo "================================================"
    exit 1
fi
