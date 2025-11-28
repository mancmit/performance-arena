#!/bin/bash

# Installation Script
# Installs all dependencies for all services

echo "📦 Installing Dependencies for All Services..."
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Node.js Service
echo -e "${YELLOW}▶️  Installing Node.js service dependencies...${NC}"
cd nodejs-service
if npm install; then
    echo -e "${GREEN}✓ Node.js service dependencies installed${NC}"
else
    echo -e "${RED}✗ Failed to install Node.js dependencies${NC}"
    exit 1
fi
cd ..
echo ""

# .NET Core Service
echo -e "${YELLOW}▶️  Restoring .NET Core service dependencies...${NC}"
cd dotnet-service
if dotnet restore; then
    echo -e "${GREEN}✓ .NET Core service dependencies restored${NC}"
else
    echo -e "${RED}✗ Failed to restore .NET dependencies${NC}"
    exit 1
fi
cd ..
echo ""

# Golang Service
echo -e "${YELLOW}▶️  Downloading Golang service dependencies...${NC}"
cd golang-service
if go mod download; then
    echo -e "${GREEN}✓ Golang service dependencies downloaded${NC}"
else
    echo -e "${RED}✗ Failed to download Go dependencies${NC}"
    exit 1
fi
cd ..
echo ""

# Vue UI
echo -e "${YELLOW}▶️  Installing Vue UI dependencies...${NC}"
cd vue-ui
if npm install; then
    echo -e "${GREEN}✓ Vue UI dependencies installed${NC}"
else
    echo -e "${RED}✗ Failed to install Vue dependencies${NC}"
    exit 1
fi
cd ..
echo ""

echo -e "${GREEN}✅ All dependencies installed successfully!${NC}"
echo ""
echo "Next steps:"
echo "  1. Run: ./check-dependencies.sh (to verify installation)"
echo "  2. Run: ./start-all.sh (macOS) or manually start each service"
echo "  3. Open: http://localhost:8080"
echo ""

