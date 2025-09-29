#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Test our Perplexity MCP Server
console.log('🧪 Testing Perplexity MCP Server...');

const server = spawn('node', ['mcp-relay-cypress-perplexity.js'], {
  cwd: __dirname,
  stdio: ['pipe', 'pipe', 'pipe']
});

let output = '';

server.stdout.on('data', (data) => {
  output += data.toString();
  console.log('📤 Server output:', data.toString());
});

server.stderr.on('data', (data) => {
  console.log('❌ Server error:', data.toString());
});

// Test basic MCP protocol - list tools
setTimeout(() => {
  console.log('🔍 Sending list_tools request...');
  
  const listToolsRequest = {
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/list'
  };
  
  server.stdin.write(JSON.stringify(listToolsRequest) + '\n');
}, 2000);

// Give the server some time to respond
setTimeout(() => {
  console.log('🛑 Stopping server...');
  server.kill('SIGINT');
  
  // Check if we got the expected output
  if (output.includes('Perplexity MCP Server running')) {
    console.log('✅ Server started successfully!');
  } else {
    console.log('❌ Server did not start properly');
  }
  
  if (output.includes('perplexity_query')) {
    console.log('✅ Tools are properly registered!');
  } else {
    console.log('❌ Tools registration failed');
  }
  
  process.exit(0);
}, 5000);

server.on('close', (code) => {
  console.log(`📊 Server process exited with code ${code}`);
});