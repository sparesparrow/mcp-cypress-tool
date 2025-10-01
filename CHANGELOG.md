# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Comprehensive unit test suite for server configuration and validation
- Integration tests for remote SSH functionality
- GitHub Actions CI/CD workflows for automated testing
- Release workflow for automated releases and changelog generation
- Structured logging utility with multiple log levels
- Configuration validation with Zod schemas
- Advanced error handling with custom error types
- Retry logic with exponential backoff
- Circuit breaker pattern for resilient operations
- Contributing guidelines and development documentation
- Comprehensive README with usage examples and API reference

### Changed
- Enhanced documentation with better structure and examples
- Improved error messages with more context
- Refactored code for better modularity and maintainability
- Updated package.json with test scripts

### Fixed
- Octal escape sequence issues in integration tests
- Browser timeout handling
- Selector fallback mechanism improvements

## [1.0.0] - 2024-01-XX

### Added
- Initial release of MCP Perplexity Server
- Support for multiple query types (search, pro_search, deep_research, labs)
- Space management functionality
- Post-processing actions (copy, download, save_url, follow_up)
- Session persistence with cookie management
- Remote SSH deployment support
- Robust selector fallback mechanism
- Configurable timeouts and retry logic
- MCP server implementation with @modelcontextprotocol/sdk
- Playwright-based browser automation
- Remote management scripts (remote-ssh.sh, remote-mcp-manager.sh)
- Basic documentation (README, MCP_SETUP, REMOTE_SSH_SETUP)

### Features
- **Browser Automation**: Headless Chromium browser control
- **Selector Resilience**: Multiple fallback selectors for UI changes
- **Session Management**: Automatic cookie saving and restoration
- **Remote Deployment**: SSH-based remote server management
- **Port Forwarding**: Automatic setup for MCP, web, and debug ports
- **Configuration**: Flexible configuration with sensible defaults

### Technical Details
- Node.js >= 18.0.0 required
- ES modules support
- Playwright for browser automation
- MCP SDK integration
- Zod for schema validation
- fs-extra for file operations

## Version History

### Pre-releases

#### [0.9.0] - Development
- Initial development version
- Core functionality implementation
- Basic testing infrastructure

---

## Migration Guides

### Migrating to 1.0.0

No migration needed for new installations.

## Deprecation Notices

None at this time.

## Security Updates

### [Unreleased]
- Added input validation for all query parameters
- Improved error handling to prevent information leakage
- SSH key security guidelines in documentation

## Breaking Changes

None in current version.

## Known Issues

### Current
- Browser selectors may need updates if Perplexity changes UI
- Remote SSH setup requires manual public key configuration
- Windows support not fully tested (primarily developed for Linux/macOS)

## Upcoming Features

See [Roadmap](README.md#-roadmap) in README.md

---

**Note**: This changelog is automatically updated during releases. Manual changes may be overwritten.

[Unreleased]: https://github.com/yourusername/mcp-perplexity-server/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/yourusername/mcp-perplexity-server/releases/tag/v1.0.0
