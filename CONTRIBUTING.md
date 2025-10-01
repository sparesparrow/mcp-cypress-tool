# Contributing to MCP Perplexity Server

Thank you for your interest in contributing to the MCP Perplexity Server! This document provides guidelines and instructions for contributing.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Testing Guidelines](#testing-guidelines)
- [Code Style](#code-style)
- [Commit Messages](#commit-messages)
- [Pull Request Process](#pull-request-process)
- [Release Process](#release-process)

## 📜 Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Respect different viewpoints and experiences

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- Git
- Basic understanding of JavaScript/Node.js
- Familiarity with MCP protocol (helpful but not required)

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:

```bash
git clone https://github.com/YOUR_USERNAME/mcp-perplexity-server.git
cd mcp-perplexity-server
```

3. Add upstream remote:

```bash
git remote add upstream https://github.com/ORIGINAL_OWNER/mcp-perplexity-server.git
```

## 🔧 Development Setup

### Install Dependencies

```bash
npm install
npx playwright install chromium --with-deps
```

### Environment Setup

Create a `.env` file (optional):

```bash
LOG_LEVEL=debug
NODE_ENV=development
```

### Verify Setup

```bash
# Run tests
npm test

# Start server
npm start
```

## 🛠️ Making Changes

### Branch Naming Convention

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring
- `test/description` - Test additions or fixes

Example:
```bash
git checkout -b feature/add-google-search-support
```

### Development Workflow

1. **Create a branch** from `main` or `develop`
2. **Make your changes** with clear, focused commits
3. **Write tests** for new functionality
4. **Update documentation** as needed
5. **Run tests** to ensure everything works
6. **Push to your fork**
7. **Create a Pull Request**

## 🧪 Testing Guidelines

### Writing Tests

All new features should include tests. We use Node.js built-in test runner.

#### Unit Test Example

```javascript
import { describe, it } from 'node:test';
import assert from 'node:assert';

describe('MyFeature', () => {
  it('should do something', () => {
    const result = myFunction();
    assert.strictEqual(result, expectedValue);
  });
});
```

#### Integration Test Example

```javascript
import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';

describe('Feature Integration', () => {
  beforeEach(async () => {
    // Setup
  });

  afterEach(async () => {
    // Cleanup
  });

  it('should integrate correctly', async () => {
    // Test implementation
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run specific test suites
npm run test:unit
npm run test:integration
npm run test:mcp

# Run with debug output
LOG_LEVEL=debug npm test
```

### Test Coverage

Aim for:
- **Unit tests**: > 80% coverage
- **Integration tests**: Critical paths covered
- **Edge cases**: Handled and tested

## 📝 Code Style

### General Guidelines

- Use ES6+ features
- Write clear, self-documenting code
- Add comments for complex logic
- Follow existing code patterns
- Use meaningful variable names

### JavaScript/Node.js Style

```javascript
// Good
async function processQuery(query) {
  const result = await fetchData(query);
  return result.data;
}

// Bad
async function pq(q) {
  let r = await fd(q);
  return r.d;
}
```

### File Organization

```javascript
// 1. Imports
import { Server } from '@modelcontextprotocol/sdk/server/index.js';

// 2. Constants
const DEFAULT_TIMEOUT = 30000;

// 3. Class definition
class MyClass {
  constructor() {
    // ...
  }
}

// 4. Exports
export default MyClass;
```

### Error Handling

Always use proper error handling:

```javascript
try {
  await riskyOperation();
} catch (error) {
  logger.error('Operation failed', { error: error.message });
  throw new MCPError('Friendly error message', 'ERROR_CODE', { details });
}
```

## 💬 Commit Messages

### Format

```
type(scope): subject

body (optional)

footer (optional)
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Test additions or fixes
- `chore`: Maintenance tasks
- `perf`: Performance improvements

### Examples

```bash
feat(selectors): add fallback selectors for input fields

Added multiple selector options to handle Perplexity UI changes.
Includes retry logic and better error messages.

Closes #123
```

```bash
fix(browser): handle timeout errors gracefully

Previously, timeout errors would crash the server.
Now they are caught and returned as proper error responses.

Fixes #456
```

## 🔀 Pull Request Process

### Before Submitting

- [ ] Tests pass: `npm test`
- [ ] Code follows style guidelines
- [ ] Documentation updated
- [ ] Commit messages are clear
- [ ] Branch is up to date with base branch

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
Describe testing performed

## Checklist
- [ ] Tests pass
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

### Review Process

1. Submit PR with clear description
2. Automated tests run via GitHub Actions
3. Code review by maintainers
4. Address feedback
5. Approval and merge

### After Merge

- Delete your feature branch
- Update your local main branch
- Close related issues

## 🚀 Release Process

Releases are managed by maintainers.

### Version Numbers

We follow [Semantic Versioning](https://semver.org/):

- **MAJOR**: Breaking changes
- **MINOR**: New features (backwards compatible)
- **PATCH**: Bug fixes (backwards compatible)

### Release Steps

1. Update version in `package.json`
2. Update CHANGELOG.md
3. Create git tag: `v1.2.3`
4. Push tag: `git push origin v1.2.3`
5. GitHub Actions creates release

## 📚 Additional Resources

### Documentation

- [README.md](README.md) - Project overview
- [MCP_SETUP.md](MCP_SETUP.md) - MCP configuration
- [REMOTE_SSH_SETUP.md](REMOTE_SSH_SETUP.md) - Remote deployment

### External Resources

- [MCP Documentation](https://modelcontextprotocol.io/docs)
- [Playwright Documentation](https://playwright.dev/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

## 🆘 Getting Help

- 💬 [GitHub Discussions](https://github.com/yourusername/mcp-perplexity-server/discussions)
- 🐛 [GitHub Issues](https://github.com/yourusername/mcp-perplexity-server/issues)
- 📧 Email: support@example.com

## 🎯 Good First Issues

Look for issues labeled `good-first-issue` or `help-wanted`:

- Documentation improvements
- Test additions
- Bug fixes with clear reproduction steps
- Code cleanup and refactoring

## 🌟 Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Credited in documentation

Thank you for contributing! 🙏
