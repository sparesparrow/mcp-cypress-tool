#!/bin/bash

# MCP Remote Connection Manager
# Manages remote MCP server connections and port forwarding

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
REMOTE_HOST="${1:-mcp-cypress-remote}"
PROJECT_DIR="/home/sparrow/mcp/servers/mcp-cypress-tool"
SSH_KEY="/home/sparrow/.ssh/mcp_cypress_key"
MCP_PORT=3000
DEBUG_PORT=9222
WEB_PORT=8080

# Function to check if remote server is accessible
check_remote_access() {
    echo -e "${YELLOW}🔍 Checking remote server access...${NC}"
    if ssh -o ConnectTimeout=10 -o BatchMode=yes "$REMOTE_HOST" "echo 'Remote server accessible'" 2>/dev/null; then
        echo -e "${GREEN}✅ Remote server is accessible${NC}"
        return 0
    else
        echo -e "${RED}❌ Remote server is not accessible${NC}"
        echo -e "${YELLOW}💡 Make sure:${NC}"
        echo "  1. SSH key is properly configured"
        echo "  2. Remote server is running SSH service"
        echo "  3. Firewall allows SSH connections"
        echo "  4. Hostname/IP is correct in ~/.ssh/config"
        return 1
    fi
}

# Function to start MCP server remotely
start_remote_mcp() {
    echo -e "${YELLOW}🚀 Starting MCP server on remote host...${NC}"
    
    # Kill any existing MCP processes
    ssh "$REMOTE_HOST" "pkill -f 'mcp-relay-cypress-perplexity' || true"
    
    # Start MCP server in background
    ssh "$REMOTE_HOST" "cd $PROJECT_DIR && nohup node mcp-relay-cypress-perplexity.js > mcp-server.log 2>&1 &"
    
    # Wait a moment for server to start
    sleep 2
    
    # Check if server is running
    if ssh "$REMOTE_HOST" "pgrep -f 'mcp-relay-cypress-perplexity' > /dev/null"; then
        echo -e "${GREEN}✅ MCP server started successfully on remote host${NC}"
        echo -e "${BLUE}📋 Server PID: $(ssh $REMOTE_HOST 'pgrep -f mcp-relay-cypress-perplexity')${NC}"
    else
        echo -e "${RED}❌ Failed to start MCP server on remote host${NC}"
        echo -e "${YELLOW}📋 Check logs: ssh $REMOTE_HOST 'cat $PROJECT_DIR/mcp-server.log'${NC}"
        return 1
    fi
}

# Function to stop remote MCP server
stop_remote_mcp() {
    echo -e "${YELLOW}🛑 Stopping MCP server on remote host...${NC}"
    if ssh "$REMOTE_HOST" "pkill -f 'mcp-relay-cypress-perplexity'"; then
        echo -e "${GREEN}✅ MCP server stopped on remote host${NC}"
    else
        echo -e "${YELLOW}⚠️  No MCP server process found on remote host${NC}"
    fi
}

# Function to check remote MCP server status
check_remote_mcp_status() {
    echo -e "${YELLOW}📊 Checking remote MCP server status...${NC}"
    if ssh "$REMOTE_HOST" "pgrep -f 'mcp-relay-cypress-perplexity' > /dev/null"; then
        local pid=$(ssh "$REMOTE_HOST" "pgrep -f mcp-relay-cypress-perplexity")
        echo -e "${GREEN}✅ MCP server is running (PID: $pid)${NC}"
        
        # Check if port is listening
        if ssh "$REMOTE_HOST" "netstat -tlnp | grep :$MCP_PORT > /dev/null"; then
            echo -e "${GREEN}✅ MCP server is listening on port $MCP_PORT${NC}"
        else
            echo -e "${YELLOW}⚠️  MCP server is running but not listening on port $MCP_PORT${NC}"
        fi
    else
        echo -e "${RED}❌ MCP server is not running on remote host${NC}"
    fi
}

# Function to setup port forwarding
setup_port_forwarding() {
    echo -e "${YELLOW}🔗 Setting up port forwarding...${NC}"
    echo -e "${BLUE}Forwarding ports:${NC}"
    echo "  - Local $MCP_PORT -> Remote $MCP_PORT (MCP server)"
    echo "  - Local $WEB_PORT -> Remote $WEB_PORT (Web interface)"
    echo "  - Local $DEBUG_PORT -> Remote $DEBUG_PORT (Debug port)"
    echo ""
    echo -e "${YELLOW}💡 Access MCP server at: http://localhost:$MCP_PORT${NC}"
    echo -e "${YELLOW}💡 Access web interface at: http://localhost:$WEB_PORT${NC}"
    echo -e "${YELLOW}💡 Debug port available at: localhost:$DEBUG_PORT${NC}"
    echo ""
    echo -e "${YELLOW}Press Ctrl+C to stop port forwarding${NC}"
    
    ssh -L $MCP_PORT:localhost:$MCP_PORT -L $WEB_PORT:localhost:$WEB_PORT -L $DEBUG_PORT:localhost:$DEBUG_PORT "$REMOTE_HOST"
}

# Function to sync local changes to remote
sync_to_remote() {
    echo -e "${YELLOW}🔄 Syncing local changes to remote server...${NC}"
    rsync -avz --exclude 'node_modules' --exclude '.git' --exclude 'logs' --exclude 'perplexity_sessions' "$PROJECT_DIR/" "$REMOTE_HOST:$PROJECT_DIR/"
    echo -e "${GREEN}✅ Sync completed${NC}"
}

# Function to view remote logs
view_remote_logs() {
    echo -e "${YELLOW}📋 Viewing remote MCP server logs...${NC}"
    ssh "$REMOTE_HOST" "tail -f $PROJECT_DIR/mcp-server.log"
}

# Function to restart remote MCP server
restart_remote_mcp() {
    echo -e "${YELLOW}🔄 Restarting remote MCP server...${NC}"
    stop_remote_mcp
    sleep 2
    start_remote_mcp
}

# Main execution
main() {
    case "${1:-help}" in
        "start")
            if check_remote_access; then
                start_remote_mcp
            fi
            ;;
        "stop")
            if check_remote_access; then
                stop_remote_mcp
            fi
            ;;
        "restart")
            if check_remote_access; then
                restart_remote_mcp
            fi
            ;;
        "status")
            if check_remote_access; then
                check_remote_mcp_status
            fi
            ;;
        "forward")
            if check_remote_access; then
                setup_port_forwarding
            fi
            ;;
        "sync")
            if check_remote_access; then
                sync_to_remote
            fi
            ;;
        "logs")
            if check_remote_access; then
                view_remote_logs
            fi
            ;;
        "test")
            check_remote_access
            ;;
        "help"|*)
            echo -e "${BLUE}MCP Remote Connection Manager${NC}"
            echo "=============================="
            echo ""
            echo -e "${BLUE}Usage: $0 [command] [remote-host]${NC}"
            echo ""
            echo -e "${BLUE}Commands:${NC}"
            echo "  start     - Start MCP server on remote host"
            echo "  stop      - Stop MCP server on remote host"
            echo "  restart   - Restart MCP server on remote host"
            echo "  status    - Check MCP server status on remote host"
            echo "  forward   - Setup port forwarding to remote host"
            echo "  sync      - Sync local changes to remote host"
            echo "  logs      - View remote MCP server logs"
            echo "  test      - Test remote host accessibility"
            echo "  help      - Show this help message"
            echo ""
            echo -e "${BLUE}Examples:${NC}"
            echo "  $0 start                    # Start on default remote host"
            echo "  $0 forward mcp-cypress-remote # Forward ports to specific host"
            echo "  $0 sync                     # Sync changes to remote"
            echo "  $0 logs                     # View remote logs"
            echo ""
            echo -e "${YELLOW}Default remote host: $REMOTE_HOST${NC}"
            echo -e "${YELLOW}Project directory: $PROJECT_DIR${NC}"
            ;;
    esac
}

main "$@"