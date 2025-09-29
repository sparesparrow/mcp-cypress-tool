#!/bin/bash

# MCP Cypress Tool Remote SSH Connection Script
# This script sets up remote SSH access for the MCP Cypress tool

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SSH_KEY_PATH="/home/sparrow/.ssh/mcp_cypress_key"
SSH_CONFIG_PATH="/home/sparrow/.ssh/config"
PROJECT_DIR="/home/sparrow/mcp/servers/mcp-cypress-tool"
REMOTE_HOST="${1:-mcp-cypress-remote}"

echo -e "${BLUE}🚀 MCP Cypress Tool Remote SSH Setup${NC}"
echo "=================================="

# Function to check if SSH key exists
check_ssh_key() {
    if [[ -f "$SSH_KEY_PATH" ]]; then
        echo -e "${GREEN}✅ SSH key found: $SSH_KEY_PATH${NC}"
        return 0
    else
        echo -e "${RED}❌ SSH key not found: $SSH_KEY_PATH${NC}"
        return 1
    fi
}

# Function to check SSH configuration
check_ssh_config() {
    if [[ -f "$SSH_CONFIG_PATH" ]]; then
        echo -e "${GREEN}✅ SSH config found: $SSH_CONFIG_PATH${NC}"
        return 0
    else
        echo -e "${RED}❌ SSH config not found: $SSH_CONFIG_PATH${NC}"
        return 1
    fi
}

# Function to start SSH service
start_ssh_service() {
    echo -e "${YELLOW}🔧 Starting SSH service...${NC}"
    sudo systemctl start ssh
    sudo systemctl enable ssh
    echo -e "${GREEN}✅ SSH service started and enabled${NC}"
}

# Function to display public key
display_public_key() {
    echo -e "${BLUE}📋 Your public key for remote access:${NC}"
    echo "=================================="
    cat "$SSH_KEY_PATH.pub"
    echo "=================================="
    echo -e "${YELLOW}💡 Add this key to your remote server's ~/.ssh/authorized_keys${NC}"
}

# Function to test SSH connection
test_ssh_connection() {
    echo -e "${YELLOW}🧪 Testing SSH connection...${NC}"
    if ssh -o ConnectTimeout=10 -o BatchMode=yes "$REMOTE_HOST" "echo 'SSH connection successful'" 2>/dev/null; then
        echo -e "${GREEN}✅ SSH connection test successful${NC}"
        return 0
    else
        echo -e "${RED}❌ SSH connection test failed${NC}"
        return 1
    fi
}

# Function to start MCP server remotely
start_remote_mcp() {
    echo -e "${YELLOW}🚀 Starting MCP server remotely...${NC}"
    ssh "$REMOTE_HOST" "cd $PROJECT_DIR && npm start" &
    echo -e "${GREEN}✅ MCP server started remotely (PID: $!)${NC}"
}

# Function to connect with port forwarding
connect_with_forwarding() {
    echo -e "${YELLOW}🔗 Connecting with port forwarding...${NC}"
    echo -e "${BLUE}Forwarded ports:${NC}"
    echo "  - Local 3000 -> Remote 3000 (MCP server)"
    echo "  - Local 8080 -> Remote 8080 (Web interface)"
    echo "  - Local 9222 -> Remote 9222 (Debug port)"
    echo ""
    echo -e "${YELLOW}Press Ctrl+C to disconnect${NC}"
    
    ssh -L 3000:localhost:3000 -L 8080:localhost:8080 -L 9222:localhost:9222 "$REMOTE_HOST"
}

# Main execution
main() {
    echo -e "${BLUE}Checking prerequisites...${NC}"
    
    if ! check_ssh_key; then
        echo -e "${RED}Please run: ssh-keygen -t rsa -b 4096 -f $SSH_KEY_PATH -N ''${NC}"
        exit 1
    fi
    
    if ! check_ssh_config; then
        echo -e "${RED}SSH configuration not found. Please check the setup.${NC}"
        exit 1
    fi
    
    # Start SSH service
    start_ssh_service
    
    # Display public key
    display_public_key
    
    # Test connection if host is specified
    if [[ "$REMOTE_HOST" != "mcp-cypress-remote" ]]; then
        if test_ssh_connection; then
            echo -e "${GREEN}🎉 Remote SSH setup complete!${NC}"
            echo ""
            echo -e "${BLUE}Available commands:${NC}"
            echo "  ./remote-ssh.sh connect          # Connect with port forwarding"
            echo "  ./remote-ssh.sh start-mcp       # Start MCP server remotely"
            echo "  ./remote-ssh.sh test            # Test SSH connection"
        else
            echo -e "${RED}❌ SSH connection failed. Please check your configuration.${NC}"
            exit 1
        fi
    else
        echo -e "${GREEN}🎉 Local SSH setup complete!${NC}"
        echo -e "${YELLOW}💡 To connect remotely, update the HostName in ~/.ssh/config${NC}"
    fi
}

# Handle command line arguments
case "${1:-setup}" in
    "setup")
        main
        ;;
    "connect")
        connect_with_forwarding
        ;;
    "start-mcp")
        start_remote_mcp
        ;;
    "test")
        test_ssh_connection
        ;;
    "key")
        display_public_key
        ;;
    *)
        echo -e "${BLUE}Usage: $0 [command]${NC}"
        echo ""
        echo "Commands:"
        echo "  setup      - Initial SSH setup (default)"
        echo "  connect    - Connect with port forwarding"
        echo "  start-mcp  - Start MCP server remotely"
        echo "  test       - Test SSH connection"
        echo "  key        - Display public key"
        echo ""
        echo "Examples:"
        echo "  $0 setup"
        echo "  $0 connect"
        echo "  $0 start-mcp"
        ;;
esac