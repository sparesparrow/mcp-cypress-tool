# Remote SSH Setup for MCP Cypress Tool

This document provides a complete guide for setting up remote SSH access to the MCP Cypress Tool.

## 🚀 Quick Start

### 1. Initial Setup
```bash
# Run the SSH setup script
./remote-ssh.sh setup

# Display your public key
./remote-ssh.sh key
```

### 2. Configure Remote Server
Add your public key to the remote server's `~/.ssh/authorized_keys`:
```bash
# Copy the public key from the setup output and add to remote server
ssh-copy-id -i ~/.ssh/mcp_cypress_key.pub user@remote-server
```

### 3. Update SSH Configuration
Edit `~/.ssh/config` and update the `HostName` for external access:
```bash
nano ~/.ssh/config
# Change HostName from localhost to your remote server IP/domain
```

### 4. Test Connection
```bash
# Test SSH connection
./remote-ssh.sh test

# Or use npm script
npm run remote:test
```

## 📋 Available Commands

### SSH Connection Script (`remote-ssh.sh`)
- `./remote-ssh.sh setup` - Initial SSH setup
- `./remote-ssh.sh connect` - Connect with port forwarding
- `./remote-ssh.sh test` - Test SSH connection
- `./remote-ssh.sh key` - Display public key

### Remote MCP Manager (`remote-mcp-manager.sh`)
- `./remote-mcp-manager.sh start` - Start MCP server remotely
- `./remote-mcp-manager.sh stop` - Stop MCP server remotely
- `./remote-mcp-manager.sh restart` - Restart MCP server remotely
- `./remote-mcp-manager.sh status` - Check remote server status
- `./remote-mcp-manager.sh forward` - Setup port forwarding
- `./remote-mcp-manager.sh sync` - Sync local changes to remote
- `./remote-mcp-manager.sh logs` - View remote server logs

### NPM Scripts
- `npm run remote:setup` - SSH setup
- `npm run remote:connect` - Connect with port forwarding
- `npm run remote:test` - Test SSH connection
- `npm run remote:start` - Start remote MCP server
- `npm run remote:stop` - Stop remote MCP server
- `npm run remote:status` - Check remote status
- `npm run remote:forward` - Setup port forwarding
- `npm run remote:sync` - Sync to remote
- `npm run remote:logs` - View remote logs

## 🔧 Configuration Files

### SSH Configuration (`~/.ssh/config`)
```bash
# MCP Cypress Tool Remote SSH Configuration
Host mcp-cypress-remote
    HostName localhost
    User sparrow
    Port 22
    IdentityFile ~/.ssh/mcp_cypress_key
    StrictHostKeyChecking no
    UserKnownHostsFile /dev/null
    ServerAliveInterval 60
    ServerAliveCountMax 3
    ForwardAgent yes
    RemoteForward 3000 localhost:3000
    RemoteForward 8080 localhost:8080
    LocalForward 9222 localhost:9222
```

### MCP Configuration (`.cursor/mcp.json`)
The MCP configuration now includes remote server options:
- `perplexity-automation-remote` - Remote Perplexity automation
- `puppeteer-remote` - Remote Puppeteer browser automation
- `filesystem-remote` - Remote filesystem access

## 🌐 Port Forwarding

When using port forwarding, the following ports are available locally:
- **Port 3000**: MCP server (access at `http://localhost:3000`)
- **Port 8080**: Web interface (access at `http://localhost:8080`)
- **Port 9222**: Debug port (for debugging)

## 🔒 Security Considerations

1. **SSH Key Security**
   - Private key is stored at `~/.ssh/mcp_cypress_key`
   - Public key is at `~/.ssh/mcp_cypress_key.pub`
   - Keep private key secure and never share it

2. **Remote Server Security**
   - Ensure SSH service is properly configured
   - Use strong authentication methods
   - Consider using non-standard SSH ports
   - Enable firewall rules appropriately

3. **Network Security**
   - Use VPN for remote connections when possible
   - Consider SSH tunneling for additional security
   - Monitor SSH access logs

## 🐛 Troubleshooting

### SSH Connection Issues
```bash
# Test basic SSH connectivity
ssh -v mcp-cypress-remote

# Check SSH service status
sudo systemctl status ssh

# Verify SSH key permissions
ls -la ~/.ssh/mcp_cypress_key*

# Test with specific key
ssh -i ~/.ssh/mcp_cypress_key mcp-cypress-remote
```

### Remote MCP Server Issues
```bash
# Check remote server status
./remote-mcp-manager.sh status

# View remote logs
./remote-mcp-manager.sh logs

# Verify remote dependencies
ssh mcp-cypress-remote "cd /home/sparrow/mcp/servers/mcp-cypress-tool && npm install"
```

### Port Forwarding Issues
```bash
# Check if ports are in use locally
netstat -tlnp | grep :3000

# Test port forwarding
./remote-mcp-manager.sh forward

# Verify remote server is running before port forwarding
./remote-mcp-manager.sh status
```

## 📚 Additional Resources

- [SSH Configuration Guide](https://www.ssh.com/academy/ssh/config)
- [MCP Documentation](https://modelcontextprotocol.io/docs)
- [Playwright Remote Debugging](https://playwright.dev/docs/debug)
- [Cursor IDE MCP Integration](https://docs.cursor.com/mcp)

## 🆘 Support

For issues with remote SSH setup:
1. Check the troubleshooting section above
2. Verify SSH configuration and permissions
3. Test with `./remote-ssh.sh test`
4. Check remote server logs and status
5. Ensure all dependencies are installed on remote server