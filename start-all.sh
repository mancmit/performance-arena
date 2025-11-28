#!/bin/bash

# Benchmark Services Starter Script
# This script starts all three backend services and the Vue UI in separate terminal tabs

echo "🚀 Starting Benchmark Services..."
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if services are already running
check_port() {
    lsof -i :$1 > /dev/null 2>&1
    return $?
}

echo "📋 Checking ports..."
if check_port 3001; then
    echo -e "${YELLOW}⚠️  Port 3001 is already in use (Node.js service)${NC}"
fi
if check_port 3002; then
    echo -e "${YELLOW}⚠️  Port 3002 is already in use (.NET service)${NC}"
fi
if check_port 3003; then
    echo -e "${YELLOW}⚠️  Port 3003 is already in use (Golang service)${NC}"
fi
if check_port 8080; then
    echo -e "${YELLOW}⚠️  Port 8080 is already in use (Vue UI)${NC}"
fi
echo ""

# Function to open new terminal tab and run command (macOS)
open_terminal_tab() {
    local title=$1
    local directory=$2
    local command=$3
    
    osascript <<EOF > /dev/null 2>&1
tell application "Terminal"
    activate
    tell application "System Events" to keystroke "t" using command down
    delay 0.5
    do script "cd '$PWD/$directory' && echo '🚀 Starting $title...' && $command" in front window
end tell
EOF
}

echo "🔧 Starting services in new terminal tabs..."
echo ""

# Start Node.js service
echo -e "${GREEN}▶️  Starting Node.js service (Port 3001)...${NC}"
open_terminal_tab "Node.js Service" "nodejs-service" "npm start"
sleep 1

# Start .NET Core service
echo -e "${GREEN}▶️  Starting .NET Core service (Port 3002)...${NC}"
open_terminal_tab ".NET Core Service" "dotnet-service" "dotnet run"
sleep 1

# Start Golang service
echo -e "${GREEN}▶️  Starting Golang service (Port 3003)...${NC}"
open_terminal_tab "Golang Service" "golang-service" "go run main.go"
sleep 1

# Start Vue UI
echo -e "${GREEN}▶️  Starting Vue UI (Port 8080)...${NC}"
open_terminal_tab "Vue UI" "vue-ui" "npm run dev"
sleep 2

echo ""
echo -e "${GREEN}✅ All services are starting!${NC}"
echo ""
echo "📝 Please wait a few seconds for all services to initialize."
echo "🌐 Once ready, open your browser to: http://localhost:8080"
echo ""
echo "💡 Tip: Check each terminal tab to verify services are running correctly."
echo ""
echo "🛑 To stop all services: Close the terminal tabs or press Ctrl+C in each tab."

