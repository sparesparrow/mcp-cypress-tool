# MCP Perplexity Server

A Model Context Protocol (MCP) server for automating Perplexity AI interactions with comprehensive browser automation capabilities.

[![CI/CD Pipeline](https://github.com/yourusername/mcp-perplexity-server/workflows/CI%2FCD%20Pipeline/badge.svg)](https://github.com/yourusername/mcp-perplexity-server/actions)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org)

## 🚀 Features

- **Space Management**: Create and organize research in Perplexity Spaces
- **Multiple Query Types**: Support for search, pro search, deep research, and labs modes
- **Post-Processing Actions**: Copy, download, save URLs, and follow-up questions
- **Session Persistence**: Automatic cookie and session management
- **Robust Error Handling**: Comprehensive retry logic with fallback selectors
- **Remote SSH Support**: Deploy and manage MCP server on remote machines
- **Comprehensive Testing**: Unit and integration tests included
- **CI/CD Ready**: GitHub Actions workflows for automated testing and deployment

## 📋 Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Usage Examples](#usage-examples)
- [Remote Deployment](#remote-deployment)
- [Testing](#testing)
- [API Reference](#api-reference)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## 🔧 Installation

### Prerequisites

- Node.js >= 18.0.0
- npm or yarn
- Playwright (installed automatically)

### Local Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/mcp-perplexity-server.git
cd mcp-perplexity-server

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium --with-deps
```

## 🎯 Quick Start

### 1. Start the MCP Server

```bash
npm start
```

### 2. Configure Your MCP Client

Add to your MCP client configuration (e.g., Cursor, Claude Desktop):

```json
{
  "mcpServers": {
    "perplexity-automation": {
      "command": "node",
      "args": ["/path/to/mcp-perplexity-server/mcp-relay-cypress-perplexity.js"],
      "env": {
        "LOG_LEVEL": "info"
      }
    }
  }
}
```

### 3. Test the Server

```bash
npm test
```

## ⚙️ Configuration

### Default Configuration

```javascript
{
  browser: {
    headless: true,        // Run browser in headless mode
    slowMo: 500,          // Slow down operations by 500ms
    timeout: 30000        // Default timeout for browser operations
  },
  timeouts: {
    search: 30000,        // 30 seconds for standard search
    pro_search: 60000,    // 60 seconds for pro search
    deep_research: 180000, // 3 minutes for deep research
    labs: 120000          // 2 minutes for labs features
  },
  retry: {
    maxAttempts: 3,       // Retry failed operations up to 3 times
    delay: 2000           // Wait 2 seconds between retries
  },
  sessionDir: 'perplexity_sessions'  // Directory for session data
}
```

### Environment Variables

- `LOG_LEVEL`: Set logging level (`error`, `warn`, `info`, `debug`, `trace`)
- `NODE_ENV`: Set environment (`development`, `production`)

## 📚 Usage Examples

### Basic Search

```javascript
{
  "query_type": "search",
  "question": "What are the latest developments in quantum computing?"
}
```

### Pro Search with Space Organization

```javascript
{
  "space_name": "Quantum Computing Research",
  "query_type": "pro_search",
  "question": "Comprehensive analysis of quantum error correction techniques",
  "action": "save_url"
}
```

### Deep Research with Follow-up

```javascript
{
  "space_name": "AI Safety",
  "query_type": "deep_research",
  "question": "What are the current challenges in AI alignment?",
  "action": "follow_up",
  "follow_up_question": "What solutions have been proposed?"
}
```

### Available Query Types

| Type | Description | Timeout |
|------|-------------|---------|
| `search` | Standard Perplexity search | 30s |
| `pro_search` | Enhanced search with Pro features | 60s |
| `deep_research` | Comprehensive research mode | 180s |
| `labs` | Experimental features | 120s |

### Available Actions

| Action | Description |
|--------|-------------|
| `copy` | Copy response to clipboard |
| `download` | Download any available assets |
| `save_url` | Save thread URL for later reference |
| `follow_up` | Ask a follow-up question |

## 🌐 Remote Deployment

### Quick Setup

```bash
# Initial SSH setup
npm run remote:setup

# Start MCP server on remote host
npm run remote:start

# Check status
npm run remote:status

# Setup port forwarding
npm run remote:forward

# Sync local changes to remote
npm run remote:sync

# View remote logs
npm run remote:logs

# Stop remote server
npm run remote:stop
```

### Remote Configuration

See [REMOTE_SSH_SETUP.md](REMOTE_SSH_SETUP.md) for detailed remote deployment instructions.

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Run Specific Test Suites

```bash
# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# MCP server test
npm run test:mcp
```

### Test Coverage

- ✅ Configuration validation
- ✅ Selector fallback mechanisms
- ✅ Retry logic
- ✅ Browser initialization
- ✅ Query type validation
- ✅ Remote SSH functionality
- ✅ Port configuration
- ✅ Error handling

## 📖 API Reference

### Tool: `perplexity_query`

Automates queries to Perplexity AI with support for Spaces, various query types, and post-processing actions.

**Input Schema:**

```typescript
{
  space_name?: string;           // Optional Space name for organization
  query_type: 'search' | 'pro_search' | 'deep_research' | 'labs';
  question: string;              // Question or query for Perplexity
  action?: 'copy' | 'download' | 'save_url' | 'follow_up';
  follow_up_question?: string;   // Required if action is 'follow_up'
}
```

**Output Schema:**

```typescript
{
  success: boolean;
  response?: {
    text: string;
    sources: string[];
  };
  action_result?: object;
  thread_url?: string;
  timestamp: string;
  error?: object;
}
```

## 🐛 Troubleshooting

### Common Issues

#### Server Won't Start

```bash
# Check Node.js version
node --version  # Should be >= 18.0.0

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Install Playwright browsers
npx playwright install chromium --with-deps
```

#### Browser Automation Fails

- Perplexity selectors may have changed - check for updates
- Verify network connectivity to perplexity.ai
- Try running in non-headless mode for debugging:
  ```javascript
  config.browser.headless = false;
  ```

#### MCP Client Can't Connect

```bash
# Verify server is running
ps aux | grep mcp-relay-cypress-perplexity

# Test server directly
npm run test:mcp

# Check configuration file paths in your MCP client
```

#### Remote SSH Issues

```bash
# Test SSH connection
npm run remote:test

# Verify SSH key
ssh-keygen -y -f ~/.ssh/mcp_cypress_key

# Check remote server logs
npm run remote:logs
```

### Debug Mode

Enable debug logging:

```bash
LOG_LEVEL=debug npm start
```

## 🏗️ Project Structure

```
mcp-perplexity-server/
├── mcp-relay-cypress-perplexity.js  # Main MCP server
├── test-mcp.js                       # Server test script
├── lib/
│   ├── logger.js                     # Logging utility
│   ├── config-validator.js           # Configuration validation
│   └── error-handler.js              # Error handling utilities
├── tests/
│   ├── unit/                         # Unit tests
│   └── integration/                  # Integration tests
├── remote-ssh.sh                     # Remote SSH setup script
├── remote-mcp-manager.sh             # Remote MCP management
├── .github/
│   └── workflows/                    # CI/CD workflows
├── docs/
│   ├── MCP_SETUP.md                  # MCP configuration guide
│   └── REMOTE_SSH_SETUP.md           # Remote deployment guide
└── perplexity_sessions/              # Session data (gitignored)
```

## 🔐 Security Considerations

- Browser runs in headless mode by default
- Session data is stored locally and not shared
- SSH keys are generated with strong encryption
- No sensitive data is logged by default
- File system access is restricted to project directory

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Write tests for new features
- Follow existing code style
- Update documentation as needed
- Ensure all tests pass before submitting PR

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Model Context Protocol](https://modelcontextprotocol.io/) - MCP specification
- [Playwright](https://playwright.dev/) - Browser automation
- [Perplexity AI](https://perplexity.ai/) - AI-powered search

## 📞 Support

- 📧 Email: support@example.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/mcp-perplexity-server/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/mcp-perplexity-server/discussions)

## 🗺️ Roadmap

- [ ] Add support for more AI platforms
- [ ] Implement caching mechanism
- [ ] Add webhook support for notifications
- [ ] Create web-based management interface
- [ ] Add Docker support
- [ ] Implement rate limiting
- [ ] Add metrics and monitoring

---

**Made with ❤️ by the MCP Community**
