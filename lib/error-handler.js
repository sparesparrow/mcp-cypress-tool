/**
 * Error handling utilities for MCP Perplexity Server
 * Provides structured error handling and retry logic
 */

export class MCPError extends Error {
  constructor(message, code, details = {}) {
    super(message);
    this.name = 'MCPError';
    this.code = code;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }

  toJSON() {
    return {
      error: this.name,
      code: this.code,
      message: this.message,
      details: this.details,
      timestamp: this.timestamp
    };
  }
}

export class BrowserError extends MCPError {
  constructor(message, details = {}) {
    super(message, 'BROWSER_ERROR', details);
    this.name = 'BrowserError';
  }
}

export class SelectorError extends MCPError {
  constructor(message, selectors = [], details = {}) {
    super(message, 'SELECTOR_ERROR', { ...details, selectors });
    this.name = 'SelectorError';
  }
}

export class TimeoutError extends MCPError {
  constructor(message, timeoutMs, details = {}) {
    super(message, 'TIMEOUT_ERROR', { ...details, timeoutMs });
    this.name = 'TimeoutError';
  }
}

export class ConfigurationError extends MCPError {
  constructor(message, details = {}) {
    super(message, 'CONFIGURATION_ERROR', details);
    this.name = 'ConfigurationError';
  }
}

export class ErrorHandler {
  constructor(logger) {
    this.logger = logger;
  }

  /**
   * Wrap a function with error handling
   * @param {Function} fn - Function to wrap
   * @param {string} context - Context for error logging
   * @returns {Function} Wrapped function
   */
  wrap(fn, context) {
    return async (...args) => {
      try {
        return await fn(...args);
      } catch (error) {
        return this.handle(error, context);
      }
    };
  }

  /**
   * Handle an error with proper logging and transformation
   * @param {Error} error - Error to handle
   * @param {string} context - Context where error occurred
   * @returns {Object} Error response object
   */
  handle(error, context = 'unknown') {
    this.logger.error(`Error in ${context}`, {
      error: error.message,
      stack: error.stack,
      ...(error.details || {})
    });

    if (error instanceof MCPError) {
      return {
        success: false,
        error: error.toJSON()
      };
    }

    // Convert unknown errors to MCPError
    const mcpError = new MCPError(
      error.message || 'Unknown error occurred',
      'INTERNAL_ERROR',
      { context, originalError: error.name }
    );

    return {
      success: false,
      error: mcpError.toJSON()
    };
  }

  /**
   * Retry a function with exponential backoff
   * @param {Function} fn - Async function to retry
   * @param {Object} options - Retry options
   * @returns {Promise} Result of function
   */
  async retry(fn, options = {}) {
    const {
      maxAttempts = 3,
      delay = 1000,
      backoffMultiplier = 2,
      onRetry = null,
      shouldRetry = null
    } = options;

    let lastError;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        
        // Check if we should retry this error
        if (shouldRetry && !shouldRetry(error)) {
          throw error;
        }

        if (attempt === maxAttempts) {
          this.logger.error(`All ${maxAttempts} retry attempts failed`, {
            error: error.message
          });
          throw error;
        }

        const waitTime = delay * Math.pow(backoffMultiplier, attempt - 1);
        
        this.logger.warn(`Attempt ${attempt}/${maxAttempts} failed, retrying in ${waitTime}ms`, {
          error: error.message
        });

        if (onRetry) {
          await onRetry(attempt, error);
        }

        await this._sleep(waitTime);
      }
    }

    throw lastError;
  }

  /**
   * Sleep for specified milliseconds
   * @private
   */
  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Create a timeout promise
   * @param {Promise} promise - Promise to add timeout to
   * @param {number} timeoutMs - Timeout in milliseconds
   * @param {string} message - Timeout error message
   * @returns {Promise} Promise with timeout
   */
  async withTimeout(promise, timeoutMs, message = 'Operation timed out') {
    let timeoutHandle;

    const timeoutPromise = new Promise((_, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(new TimeoutError(message, timeoutMs));
      }, timeoutMs);
    });

    try {
      const result = await Promise.race([promise, timeoutPromise]);
      clearTimeout(timeoutHandle);
      return result;
    } catch (error) {
      clearTimeout(timeoutHandle);
      throw error;
    }
  }

  /**
   * Execute function with circuit breaker pattern
   * @param {Function} fn - Function to execute
   * @param {Object} options - Circuit breaker options
   * @returns {Promise} Result of function
   */
  async withCircuitBreaker(fn, options = {}) {
    const {
      failureThreshold = 5,
      resetTimeout = 60000,
      onOpen = null,
      onClose = null
    } = options;

    if (!this.circuitState) {
      this.circuitState = {
        failures: 0,
        state: 'closed', // closed, open, half-open
        lastFailureTime: null
      };
    }

    // Check if circuit is open
    if (this.circuitState.state === 'open') {
      const timeSinceFailure = Date.now() - this.circuitState.lastFailureTime;
      
      if (timeSinceFailure < resetTimeout) {
        throw new MCPError(
          'Circuit breaker is open, request rejected',
          'CIRCUIT_OPEN',
          { timeSinceFailure, resetTimeout }
        );
      } else {
        this.circuitState.state = 'half-open';
        this.logger.info('Circuit breaker entering half-open state');
      }
    }

    try {
      const result = await fn();
      
      // Success - reset circuit
      if (this.circuitState.state === 'half-open') {
        this.circuitState.state = 'closed';
        this.circuitState.failures = 0;
        this.logger.info('Circuit breaker closed');
        if (onClose) onClose();
      }

      return result;
    } catch (error) {
      this.circuitState.failures++;
      this.circuitState.lastFailureTime = Date.now();

      if (this.circuitState.failures >= failureThreshold) {
        this.circuitState.state = 'open';
        this.logger.error('Circuit breaker opened', {
          failures: this.circuitState.failures,
          threshold: failureThreshold
        });
        if (onOpen) onOpen();
      }

      throw error;
    }
  }
}

export default ErrorHandler;
