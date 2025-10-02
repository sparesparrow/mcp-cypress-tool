/**
 * Configuration validator for MCP Perplexity Server
 * Validates and sanitizes configuration objects
 */

import { z } from 'zod';

// Browser configuration schema
const BrowserConfigSchema = z.object({
  headless: z.boolean().default(true),
  slowMo: z.number().min(0).max(5000).default(500),
  timeout: z.number().min(1000).max(120000).default(30000)
});

// Timeouts configuration schema
const TimeoutsConfigSchema = z.object({
  search: z.number().min(1000).max(300000).default(30000),
  pro_search: z.number().min(1000).max(300000).default(60000),
  deep_research: z.number().min(1000).max(600000).default(180000),
  labs: z.number().min(1000).max(300000).default(120000)
});

// Retry configuration schema
const RetryConfigSchema = z.object({
  maxAttempts: z.number().min(1).max(10).default(3),
  delay: z.number().min(100).max(10000).default(2000)
});

// Selector configuration schema
const SelectorSchema = z.array(z.string()).min(1);

const SelectorsConfigSchema = z.object({
  spaces: z.object({
    menu: SelectorSchema,
    create: SelectorSchema,
    list: SelectorSchema,
    item: SelectorSchema
  }),
  query_modes: z.object({
    search: SelectorSchema,
    pro_search: SelectorSchema,
    deep_research: SelectorSchema,
    labs: SelectorSchema
  }),
  input: z.object({
    textarea: SelectorSchema,
    submit: SelectorSchema
  }),
  loading: z.object({
    spinner: SelectorSchema,
    thinking: SelectorSchema
  }),
  response: z.object({
    answer: SelectorSchema,
    sources: SelectorSchema,
    copy_btn: SelectorSchema
  })
});

// Full configuration schema
const ConfigSchema = z.object({
  browser: BrowserConfigSchema,
  timeouts: TimeoutsConfigSchema,
  retry: RetryConfigSchema,
  sessionDir: z.string().min(1).default('perplexity_sessions'),
  selectors: SelectorsConfigSchema
});

export class ConfigValidator {
  /**
   * Validate and sanitize configuration
   * @param {Object} config - Configuration object to validate
   * @returns {Object} Validated and sanitized configuration
   * @throws {Error} If configuration is invalid
   */
  static validate(config) {
    try {
      return ConfigSchema.parse(config);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map(err => 
          `${err.path.join('.')}: ${err.message}`
        ).join(', ');
        throw new Error(`Configuration validation failed: ${errorMessages}`);
      }
      throw error;
    }
  }

  /**
   * Validate partial configuration and merge with defaults
   * @param {Object} config - Partial configuration object
   * @param {Object} defaults - Default configuration
   * @returns {Object} Merged and validated configuration
   */
  static validatePartial(config, defaults) {
    const merged = this._deepMerge(defaults, config);
    return this.validate(merged);
  }

  /**
   * Deep merge two objects
   * @private
   */
  static _deepMerge(target, source) {
    const output = { ...target };
    
    if (this._isObject(target) && this._isObject(source)) {
      Object.keys(source).forEach(key => {
        if (this._isObject(source[key])) {
          if (!(key in target)) {
            output[key] = source[key];
          } else {
            output[key] = this._deepMerge(target[key], source[key]);
          }
        } else {
          output[key] = source[key];
        }
      });
    }
    
    return output;
  }

  /**
   * Check if value is a plain object
   * @private
   */
  static _isObject(item) {
    return item && typeof item === 'object' && !Array.isArray(item);
  }

  /**
   * Validate query arguments
   * @param {Object} args - Query arguments to validate
   * @returns {boolean} True if valid
   * @throws {Error} If arguments are invalid
   */
  static validateQueryArgs(args) {
    const validQueryTypes = ['search', 'pro_search', 'deep_research', 'labs'];
    const validActions = ['copy', 'download', 'save_url', 'follow_up'];

    if (!args.question || typeof args.question !== 'string' || args.question.trim().length === 0) {
      throw new Error('Question is required and must be a non-empty string');
    }

    if (!validQueryTypes.includes(args.query_type)) {
      throw new Error(`Invalid query_type: ${args.query_type}. Must be one of: ${validQueryTypes.join(', ')}`);
    }

    if (args.action && !validActions.includes(args.action)) {
      throw new Error(`Invalid action: ${args.action}. Must be one of: ${validActions.join(', ')}`);
    }

    if (args.action === 'follow_up' && !args.follow_up_question) {
      throw new Error('follow_up_question is required when action is "follow_up"');
    }

    if (args.space_name && typeof args.space_name !== 'string') {
      throw new Error('space_name must be a string');
    }

    return true;
  }
}

export default ConfigValidator;
