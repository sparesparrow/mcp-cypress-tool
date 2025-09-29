import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { chromium } from 'playwright';
import * as fs from 'fs-extra';
import * as path from 'path';
import { z } from 'zod';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

// Default selectors for Perplexity with fallbacks
const DEFAULT_SELECTORS = {
  spaces: {
    menu: ["button[aria-label='Spaces']", "button:has-text('Spaces')"],
    create: ["button:has-text('Create new Space')", "button:has-text('New Space')"],
    list: ["[data-testid='spaces-list']", ".spaces-list"],
    item: ["[data-testid='space-item']", ".space-item"]
  },
  query_modes: {
    search: ["button[data-mode='search']", "button:has-text('Search')"],
    pro_search: ["button[data-mode='pro']", "button:has-text('Pro')"],
    deep_research: ["button[data-mode='deep-research']", "button:has-text('Deep Research')"],
    labs: ["button[data-mode='labs']", "button:has-text('Labs')"]
  },
  input: {
    textarea: ["textarea[placeholder*='What do you want to know']", "textarea[placeholder*='Ask']", "textarea"],
    submit: ["button[type='submit']", "button:has-text('Submit')", "button:has-text('Ask')"]
  },
  loading: {
    spinner: [".loading-spinner", ".spinner"],
    thinking: ["[data-testid='thinking']", ".thinking", "[data-loading]"]
  },
  response: {
    answer: ["[data-testid='answer']", ".answer", ".response"],
    sources: ["[data-testid='sources']", ".sources"],
    copy_btn: ["button[aria-label='Copy']", "button:has-text('Copy')"]
  }
};

// Default configuration
const DEFAULT_CONFIG = {
  browser: {
    headless: true,
    slowMo: 500,
    timeout: 30000
  },
  timeouts: {
    search: 30000,
    pro_search: 60000,
    deep_research: 180000,
    labs: 120000
  },
  retry: {
    maxAttempts: 3,
    delay: 2000
  },
  sessionDir: 'perplexity_sessions',
  selectors: DEFAULT_SELECTORS
};

// Schéma pro Perplexity dotazy
const PerplexityQuerySchema = z.object({
  space_name: z.string().optional().describe('Název Space pro organizaci výzkumu'),
  query_type: z.enum(['search', 'pro_search', 'deep_research', 'labs']).describe('Typ dotazu'),
  question: z.string().describe('Otázka nebo dotaz pro Perplexity'),
  action: z.enum(['copy', 'download', 'save_url', 'follow_up']).optional().describe('Akce po získání odpovědi'),
  follow_up_question: z.string().optional().describe('Následný dotaz')
});

class PerplexityMCPServer {
  constructor(config = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };

    this.server = new Server(
      { name: 'perplexity-automation', version: '1.0.0' },
      {
        capabilities: {
          tools: {},
          resources: {},
          prompts: {},
          logging: {}
        }
      }
    );

    this.browser = null;
    this.page = null;
    this.sessionsDir = path.join(process.cwd(), this.config.sessionDir);

    this.setupTools();
    fs.ensureDirSync(this.sessionsDir);
  }

  // Helper method to try selectors with fallbacks
  async trySelectors(selectors, action = 'click', options = {}) {
    for (const selector of selectors) {
      try {
        console.log(`Trying selector: ${selector}`);
        if (action === 'click') {
          await this.page.click(selector, options);
        } else if (action === 'waitForSelector') {
          await this.page.waitForSelector(selector, options);
        } else if (action === 'fill') {
          await this.page.fill(selector, options.value);
        }
        console.log(`Selector succeeded: ${selector}`);
        return selector; // Return the successful selector
      } catch (error) {
        console.warn(`Selector failed: ${selector}, trying next...`);
      }
    }
    throw new Error(`All selectors failed: ${selectors.join(', ')}`);
  }

  setupTools() {
    // Tool 1: Perplexity Query - Hlavní automatizační tool
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      if (request.params.name === 'perplexity_query') {
        const args = PerplexityQuerySchema.parse(request.params.arguments);
        return await this.executePerplexityQuery(args);
      }
      throw new Error(`Unknown tool: ${request.params.name}`);
    });

    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: 'perplexity_query',
          description: 'Automatizuje dotazy do Perplexity AI s podporou Spaces, různých typů dotazů a post-processing akcí',
          inputSchema: PerplexityQuerySchema
        }
      ]
    }));
  }

  async executePerplexityQuery(args) {
    console.log('Starting Perplexity query execution:', { query_type: args.query_type, question: args.question.substring(0, 50) + '...' });

    try {
      await this.initBrowser();

      // 1. Navigace na Perplexity
      console.log('Navigating to Perplexity.ai...');
      await this.page.goto('https://perplexity.ai', { waitUntil: 'domcontentloaded' });

      // 2. Správa Spaces
      if (args.space_name) {
        console.log('Managing space:', args.space_name);
        await this.selectOrCreateSpace(args.space_name);
      }

      // 3. Nastavení typu dotazu
      console.log('Selecting query type:', args.query_type);
      await this.selectQueryType(args.query_type);

      // 4. Zadání dotazu
      console.log('Inputting query...');
      await this.inputQuery(args.question);

      // 5. Čekání na dokončení
      console.log('Waiting for response...');
      const response = await this.waitForResponse(args.query_type);
      console.log('Response received, length:', response.text.length);

      // 6. Post-processing akce
      let actionResult = null;
      if (args.action) {
        console.log('Performing action:', args.action);
        actionResult = await this.performAction(args.action, args.follow_up_question);
      }

      console.log('Query execution completed successfully');
      return {
        success: true,
        response,
        action_result: actionResult,
        thread_url: this.page.url(),
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error('Query execution failed:', error.message);
      return {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async initBrowser() {
    try {
      if (!this.browser) {
        console.log('Launching browser with config:', this.config.browser);
        this.browser = await chromium.launch({
          headless: this.config.browser.headless,
          slowMo: this.config.browser.slowMo,
          timeout: this.config.browser.timeout
        });
      }

      if (!this.page) {
        console.log('Creating new page...');
        this.page = await this.browser.newPage();
        // Load cookies/session if exists
        const sessionFile = path.join(this.sessionsDir, 'perplexity_session.json');
        if (await fs.pathExists(sessionFile)) {
          console.log('Loading saved session...');
          const cookies = await fs.readJson(sessionFile);
          await this.page.context().addCookies(cookies);
        }
      }
    } catch (error) {
      console.error('Failed to initialize browser:', error.message);
      throw new Error(`Browser initialization failed: ${error.message}`);
    }
  }

  async selectOrCreateSpace(spaceName) {
    try {
      console.log(`Selecting or creating space: ${spaceName}`);

      // Klik na Spaces menu
      await this.trySelectors(this.config.selectors.spaces.menu);
      await this.trySelectors(this.config.selectors.spaces.list, 'waitForSelector');

      // Hledání existujícího Space
      const spaceExists = await this.page.locator(`text="${spaceName}"`).count() > 0;

      if (!spaceExists) {
        console.log('Space does not exist, creating new one...');
        // Vytvoření nového Space
        await this.trySelectors(this.config.selectors.spaces.create);
        await this.page.fill('input[placeholder*="Space name"]', spaceName);
        await this.page.click('button:has-text("Create")');
      } else {
        console.log('Space exists, selecting it...');
        // Výběr existujícího Space
        await this.page.click(`text="${spaceName}"`);
      }

      await this.page.waitForTimeout(2000); // Čekání na načtení Space
      console.log('Space selection completed');
    } catch (error) {
      console.warn(`Space selection failed: ${error.message}`);
    }
  }

  async selectQueryType(queryType) {
    console.log(`Selecting query type: ${queryType}`);

    const selectors = this.config.selectors.query_modes[queryType];
    if (selectors) {
      try {
        await this.trySelectors(selectors);
        await this.page.waitForTimeout(1000);
        console.log(`Query type ${queryType} selected`);
      } catch (error) {
        console.warn(`Query type selection failed: ${error.message}`);
      }
    } else {
      console.warn(`Unknown query type: ${queryType}`);
    }
  }

  async inputQuery(question) {
    console.log('Inputting query...');

    // Najít textarea pro input
    await this.trySelectors(this.config.selectors.input.textarea, 'waitForSelector');
    await this.trySelectors(this.config.selectors.input.textarea, 'fill', { value: question });

    // Odeslání dotazu
    await this.trySelectors(this.config.selectors.input.submit);
    console.log('Query submitted');
  }

  async waitForResponse(queryType) {
    const timeout = this.config.timeouts[queryType] || this.config.timeouts.search;

    try {
      // Čekání na zmizení loading indikátoru
      console.log('Waiting for loading to complete...');
      for (const selector of this.config.selectors.loading.thinking) {
        try {
          await this.page.waitForSelector(selector, {
            state: 'hidden',
            timeout: Math.min(timeout / 2, 30000) // Shorter timeout for loading
          });
          console.log('Loading indicator disappeared');
          break;
        } catch (error) {
          // Try next selector
        }
      }
    } catch (error) {
      console.warn('Loading indicator timeout, continuing anyway...');
    }

    // Čekání na odpověď s retry logikou
    console.log('Waiting for answer to appear...');
    let attempts = 0;

    while (attempts < this.config.retry.maxAttempts) {
      try {
        await this.trySelectors(this.config.selectors.response.answer, 'waitForSelector', {
          timeout: Math.min(timeout / this.config.retry.maxAttempts, 10000)
        });
        break; // Success, exit retry loop
      } catch (error) {
        attempts++;
        if (attempts >= this.config.retry.maxAttempts) {
          throw new Error(`Answer did not appear after ${this.config.retry.maxAttempts} attempts: ${error.message}`);
        }
        console.warn(`Answer wait attempt ${attempts} failed, retrying...`);
        await this.page.waitForTimeout(this.config.retry.delay); // Wait before retry
      }
    }

    // Extrakce odpovědi
    let answerText = null;
    for (const selector of this.config.selectors.response.answer) {
      try {
        answerText = await this.page.textContent(selector);
        if (answerText) break;
      } catch (error) {
        // Try next selector
      }
    }

    console.log('Answer extracted, length:', answerText?.length || 0);

    // Extrakce zdrojů
    let sources = [];
    for (const selector of this.config.selectors.response.sources) {
      try {
        sources = await this.page.$$eval(
          selector + ' a',
          links => links.map(link => link.href)
        );
        if (sources.length > 0) break;
      } catch (error) {
        // Try next selector
      }
    }

    return {
      text: answerText || '',
      sources: sources || []
    };
  }

  async performAction(action, followUpQuestion) {
    switch (action) {
      case 'copy':
        return await this.copyToClipboard();
      case 'download':
        return await this.downloadAssets();
      case 'save_url':
        return await this.saveThreadUrl();
      case 'follow_up':
        if (followUpQuestion) {
          return await this.addFollowUp(followUpQuestion);
        }
        break;
    }
    return null;
  }

  async copyToClipboard() {
    try {
      await this.trySelectors(this.config.selectors.response.copy_btn);
      return { action: 'copy', success: true };
    } catch (error) {
      return { action: 'copy', success: false, error: error.message };
    }
  }

  async downloadAssets() {
    const downloads = [];

    // Najít všechny downloadable assets
    const downloadButtons = await this.page.$$('button[aria-label*="download"], a[download]');

    for (const button of downloadButtons) {
      try {
        const [download] = await Promise.all([
          this.page.waitForEvent('download'),
          button.click()
        ]);

        const filename = download.suggestedFilename();
        const filepath = path.join(this.sessionsDir, 'downloads', filename);
        await fs.ensureDir(path.dirname(filepath));
        await download.saveAs(filepath);

        downloads.push({ filename, filepath });
      } catch (error) {
        console.warn(`Download failed: ${error.message}`);
      }
    }

    return { action: 'download', downloads };
  }

  async saveThreadUrl() {
    const url = this.page.url();
    const timestamp = new Date().toISOString();

    const threadsFile = path.join(this.sessionsDir, 'saved_threads.json');
    let threads = [];

    if (await fs.pathExists(threadsFile)) {
      threads = await fs.readJson(threadsFile);
    }

    threads.push({ url, timestamp });
    await fs.writeJson(threadsFile, threads, { spaces: 2 });

    return { action: 'save_url', url, saved_count: threads.length };
  }

  async addFollowUp(question) {
    try {
      // Najít follow-up input (obvykle na konci stránky)
      await this.page.waitForSelector('input[placeholder*="Follow up"], textarea[placeholder*="Follow up"]');
      await this.page.fill('input[placeholder*="Follow up"], textarea[placeholder*="Follow up"]', question);
      await this.page.press('input[placeholder*="Follow up"], textarea[placeholder*="Follow up"]', 'Enter');

      return { action: 'follow_up', question, success: true };
    } catch (error) {
      return { action: 'follow_up', question, success: false, error: error.message };
    }
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.log('Perplexity MCP Server running');
  }

  async cleanup() {
    if (this.page) {
      // Uložení session cookies
      const cookies = await this.page.context().cookies();
      const sessionFile = path.join(this.sessionsDir, 'perplexity_session.json');
      await fs.writeJson(sessionFile, cookies);
    }

    if (this.browser) {
      await this.browser.close();
    }
  }
}

// Spuštění serveru
const server = new PerplexityMCPServer();
server.start().catch(console.error);

// Graceful shutdown
process.on('SIGINT', async () => {
  await server.cleanup();
  process.exit(0);
});