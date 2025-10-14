#!/bin/bash

# Satellite Mapping Application - Setup Verification Script
# This script verifies that the project is set up correctly

set -e

echo "🛰️  Satellite Mapping Application - Setup Verification"
echo "========================================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node version
echo "Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -ge 18 ]; then
    echo -e "${GREEN}✓${NC} Node.js version: $(node -v)"
else
    echo -e "${RED}✗${NC} Node.js version must be >= 18.0.0 (found: $(node -v))"
    exit 1
fi

# Check Yarn version
echo "Checking Yarn version..."
if command -v yarn &> /dev/null; then
    echo -e "${GREEN}✓${NC} Yarn version: $(yarn -v)"
else
    echo -e "${RED}✗${NC} Yarn is not installed"
    exit 1
fi

# Check project structure
echo ""
echo "Checking project structure..."

check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
    else
        echo -e "${RED}✗${NC} Missing: $1"
        exit 1
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1/"
    else
        echo -e "${RED}✗${NC} Missing directory: $1/"
        exit 1
    fi
}

# Root files
check_file "package.json"
check_file "README.md"
check_file "SETUP.md"
check_file ".cursorrules"
check_file ".prettierrc"
check_file ".gitignore"

# Backend
check_dir "backend"
check_file "backend/package.json"
check_file "backend/tsconfig.json"
check_file "backend/vitest.config.ts"
check_file "backend/.eslintrc.js"
check_file "backend/src/index.ts"
check_dir "backend/src/routes"
check_dir "backend/src/services"
check_dir "backend/src/types"

# Frontend
check_dir "frontend"
check_file "frontend/package.json"
check_file "frontend/tsconfig.json"
check_file "frontend/vite.config.ts"
check_file "frontend/vitest.config.ts"
check_file "frontend/.eslintrc.js"
check_file "frontend/index.html"
check_file "frontend/src/App.tsx"
check_file "frontend/src/main.tsx"
check_dir "frontend/src/components"
check_dir "frontend/src/services"
check_dir "frontend/src/types"

echo ""
echo -e "${GREEN}✓${NC} All required files and directories are present!"

# Check if dependencies are installed
echo ""
echo "Checking dependencies..."

if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} Root node_modules found"
else
    echo -e "${YELLOW}!${NC} Root node_modules not found - run 'yarn install'"
fi

if [ -d "backend/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Backend node_modules found"
else
    echo -e "${YELLOW}!${NC} Backend node_modules not found - run 'yarn install'"
fi

if [ -d "frontend/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Frontend node_modules found"
else
    echo -e "${YELLOW}!${NC} Frontend node_modules not found - run 'yarn install'"
fi

echo ""
echo "========================================================"
echo -e "${GREEN}✓ Setup verification complete!${NC}"
echo ""
echo "Next steps:"
echo "  1. Install dependencies: ${YELLOW}yarn install${NC}"
echo "  2. Start development: ${YELLOW}yarn dev${NC}"
echo "  3. Run tests: ${YELLOW}yarn test${NC}"
echo "  4. Check linting: ${YELLOW}yarn lint${NC}"
echo ""
echo "Access the application:"
echo "  - Frontend: ${YELLOW}http://localhost:3000${NC}"
echo "  - Backend API: ${YELLOW}http://localhost:3001${NC}"
echo ""
echo "For more information, see:"
echo "  - ${YELLOW}README.md${NC} - Project overview"
echo "  - ${YELLOW}SETUP.md${NC} - Detailed setup guide"
echo "  - ${YELLOW}.cursorrules${NC} - Development guidelines"
echo ""

