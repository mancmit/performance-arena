#!/bin/bash

# Dependency Checker Script
# Verifies that all required tools are installed with correct versions

echo "🔍 Checking Dependencies for Benchmark Project..."
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

all_good=true

# Check Node.js
echo -n "Node.js: "
if command -v node &> /dev/null; then
    version=$(node --version)
    major_version=$(echo $version | cut -d'.' -f1 | sed 's/v//')
    if [ $major_version -ge 20 ]; then
        echo -e "${GREEN}✓ $version${NC}"
    else
        echo -e "${YELLOW}⚠️  $version (v20.x or later recommended)${NC}"
    fi
else
    echo -e "${RED}✗ Not installed${NC}"
    all_good=false
fi

# Check npm
echo -n "npm: "
if command -v npm &> /dev/null; then
    version=$(npm --version)
    echo -e "${GREEN}✓ v$version${NC}"
else
    echo -e "${RED}✗ Not installed${NC}"
    all_good=false
fi

# Check .NET
echo -n ".NET SDK: "
if command -v dotnet &> /dev/null; then
    version=$(dotnet --version)
    major_version=$(echo $version | cut -d'.' -f1)
    if [ $major_version -ge 8 ]; then
        echo -e "${GREEN}✓ $version${NC}"
    else
        echo -e "${YELLOW}⚠️  $version (8.0 or later recommended)${NC}"
    fi
else
    echo -e "${RED}✗ Not installed${NC}"
    all_good=false
fi

# Check Go
echo -n "Go: "
if command -v go &> /dev/null; then
    version=$(go version | awk '{print $3}')
    echo -e "${GREEN}✓ $version${NC}"
else
    echo -e "${RED}✗ Not installed${NC}"
    all_good=false
fi

echo ""
echo "📦 Checking Project Dependencies..."
echo ""

# Check Node.js service dependencies
echo -n "Node.js service dependencies: "
if [ -d "nodejs-service/node_modules" ]; then
    echo -e "${GREEN}✓ Installed${NC}"
else
    echo -e "${YELLOW}⚠️  Not installed. Run: cd nodejs-service && npm install${NC}"
fi

# Check Vue UI dependencies
echo -n "Vue UI dependencies: "
if [ -d "vue-ui/node_modules" ]; then
    echo -e "${GREEN}✓ Installed${NC}"
else
    echo -e "${YELLOW}⚠️  Not installed. Run: cd vue-ui && npm install${NC}"
fi

# Check .NET dependencies
echo -n ".NET service dependencies: "
if [ -d "dotnet-service/obj" ]; then
    echo -e "${GREEN}✓ Restored${NC}"
else
    echo -e "${YELLOW}⚠️  Not restored. Run: cd dotnet-service && dotnet restore${NC}"
fi

# Check Go dependencies
echo -n "Go service dependencies: "
if [ -f "golang-service/go.sum" ]; then
    echo -e "${GREEN}✓ Downloaded${NC}"
else
    echo -e "${YELLOW}⚠️  Not downloaded. Run: cd golang-service && go mod download${NC}"
fi

echo ""

if [ "$all_good" = true ]; then
    echo -e "${GREEN}✅ All dependencies are satisfied!${NC}"
    echo ""
    echo "You can now run the services:"
    echo "  Option 1: Use ./start-all.sh (macOS only)"
    echo "  Option 2: Manually start each service in separate terminals"
else
    echo -e "${RED}❌ Some dependencies are missing. Please install them first.${NC}"
    echo ""
    echo "Installation guides:"
    echo "  Node.js: https://nodejs.org/"
    echo "  .NET SDK: https://dotnet.microsoft.com/download"
    echo "  Go: https://go.dev/doc/install"
fi

echo ""

