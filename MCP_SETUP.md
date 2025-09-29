# MCP Servers Configuration Guide

This guide explains how to set up and use the Model Context Protocol (MCP) servers with Cursor, Claude Desktop, and Gemini CLI.

## 🏗️ Installed Servers

### 1. Perplexity Automation Server
- **Path**: `/home/sparrow/mcp/servers/mcp-cypress-tool/mcp-relay-cypress-perplexity.js`
- **Purpose**: Automates interactions with Perplexity AI
- **Features**:
  - Space management (create/select)
  - Multiple query types (search, pro_search, deep_research, labs)
  - Post-processing actions (copy, download, save URLs, follow-ups)
  - Session persistence
  - Robust error handling with retries

### 2. Puppeteer Browser Automation
- **Package**: `puppeteer-mcp-server`
- **Purpose**: Web browser automation and scraping
- **Features**: Page navigation, element interaction, screenshot capture

### 3. Filesystem Access
- **Package**: `@modelcontextprotocol/server-filesystem`
- **Purpose**: File and directory operations
- **Scope**: `/home/sparrow` directory access

## 📁 Configuration Files

### Cursor IDE Configuration
```
.cursor/mcp.json
```

### Claude Desktop Configuration
```
~/.config/claude-desktop/claude_desktop_config.json
```

### Gemini CLI Configuration
```
~/.config/gemini/mcp_servers.json
```

## 🚀 Usage Examples

### Perplexity Automation Tool

```javascript
// Query Perplexity with basic search
{
  "query_type": "search",
  "question": "What are the latest developments in AI safety?"
}

// Deep research with Space organization
{
  "space_name": "AI Research",
  "query_type": "deep_research", 
  "question": "Comprehensive analysis of transformer architecture improvements",
  "action": "save_url"
}

// Pro search with follow-up
{
  "query_type": "pro_search",
  "question": "Best practices for Docker container security",
  "action": "follow_up",
  "follow_up_question": "What are the specific tools for scanning container vulnerabilities?"
}
```

### Available Query Types
- `search`: Standard Perplexity search
- `pro_search`: Perplexity Pro search with enhanced features
- `deep_research`: Comprehensive research mode
- `labs`: Experimental features mode

### Available Actions
- `copy`: Copy response to clipboard
- `download`: Download any available assets
- `save_url`: Save thread URL for later reference
- `follow_up`: Ask a follow-up question

## 🧪 Testing

Run the test script to verify server functionality:

```bash
node test-mcp.js
```

Expected output:
- ✅ Server started successfully!
- ✅ Tools are properly registered!

## 🔧 Starting Servers

### Manual Start
```bash
npm start
```

### Remote SSH Setup
The project now supports remote SSH connections for distributed MCP server deployment.

#### Initial SSH Setup
```bash
# Run the SSH setup script
./remote-ssh.sh setup

# Display your public key for remote server setup
./remote-ssh.sh key
```

#### Remote Server Configuration
1. **Add your public key to the remote server:**
   ```bash
   # Copy the public key from the setup output
   ssh-copy-id -i ~/.ssh/mcp_cypress_key.pub user@remote-server
   
   # Or manually add to ~/.ssh/authorized_keys on remote server
   cat ~/.ssh/mcp_cypress_key.pub >> ~/.ssh/authorized_keys
   ```

2. **Update SSH configuration for external access:**
   ```bash
   # Edit ~/.ssh/config and update HostName
   nano ~/.ssh/config
   # Change HostName from localhost to your remote server IP/domain
   ```

#### Remote MCP Server Management
```bash
# Start MCP server on remote host
./remote-mcp-manager.sh start

# Check remote server status
./remote-mcp-manager.sh status

# Setup port forwarding to access remote MCP server locally
./remote-mcp-manager.sh forward

# Sync local changes to remote server
./remote-mcp-manager.sh sync

# View remote server logs
./remote-mcp-manager.sh logs

# Stop remote MCP server
./remote-mcp-manager.sh stop
```

#### Remote Connection Commands
```bash
# Connect with port forwarding (MCP server accessible at localhost:3000)
./remote-ssh.sh connect

# Test SSH connection
./remote-ssh.sh test

# Start MCP server remotely
./remote-ssh.sh start-mcp
```

### Background Service (systemd example)
```bash
# Create service file
sudo nano /etc/systemd/user/perplexity-mcp.service

# Service content:
[Unit]
Description=Perplexity MCP Server
After=network.target

[Service]
Type=simple
User=sparrow
WorkingDirectory=/home/sparrow/mcp/servers/mcp-cypress-tool
ExecStart=/usr/bin/node mcp-relay-cypress-perplexity.js
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=default.target

# Enable and start
systemctl --user daemon-reload
systemctl --user enable perplexity-mcp.service
systemctl --user start perplexity-mcp.service
```

## 🐛 Troubleshooting

### Common Issues

1. **Server won't start**
   - Check Node.js version (>=18.0.0 required)
   - Verify all dependencies are installed: `npm install`
   - Ensure Playwright browsers are installed: `npx playwright install chromium`

2. **Browser automation fails**
   - Perplexity selectors may have changed
   - Check browser configuration in DEFAULT_CONFIG
   - Verify network connectivity

3. **MCP client can't connect**
   - Verify configuration file paths
   - Check server is running: `ps aux | grep mcp-relay-cypress-perplexity`
   - Test with: `node test-mcp.js`

### Remote SSH Issues

4. **SSH connection fails**
   - Test SSH connection: `./remote-ssh.sh test`
   - Verify SSH key is properly configured: `./remote-ssh.sh key`
   - Check SSH service is running: `sudo systemctl status ssh`
   - Ensure firewall allows SSH: `sudo ufw allow ssh`

5. **Remote MCP server won't start**
   - Check remote server status: `./remote-mcp-manager.sh status`
   - View remote logs: `./remote-mcp-manager.sh logs`
   - Verify Node.js is installed on remote server
   - Check remote server dependencies: `ssh mcp-cypress-remote "cd /home/sparrow/mcp/servers/mcp-cypress-tool && npm install"`

6. **Port forwarding issues**
   - Verify ports are not in use locally: `netstat -tlnp | grep :3000`
   - Check remote server firewall settings
   - Test port forwarding: `./remote-mcp-manager.sh forward`
   - Ensure remote MCP server is running before port forwarding

7. **Sync issues**
   - Check rsync is installed: `which rsync`
   - Verify remote directory permissions
   - Test sync: `./remote-mcp-manager.sh sync`
   - Check disk space on remote server

### Logs and Debugging

- Server logs appear in console output
- Session data stored in: `perplexity_sessions/`
- Browser screenshots saved during errors (if configured)

## 🔐 Security Notes

- Browser runs in headless mode by default for security
- Session data is stored locally
- No sensitive data is logged by default
- File system access is restricted to user home directory

## 📚 Additional Resources

- [MCP Documentation](https://modelcontextprotocol.io/docs)
- [Playwright Documentation](https://playwright.dev/)
- [Cursor IDE MCP Integration](https://docs.cursor.com/mcp)

## 🆘 Support

For issues specific to this setup:
1. Check the troubleshooting section above
2. Test with `node test-mcp.js`
3. Review server logs for error details
4. Verify Perplexity.ai is accessible in your region