/**
 * Logger utility for MCP Perplexity Server
 * Provides structured logging with different log levels
 */

export class Logger {
  constructor(options = {}) {
    this.level = options.level || process.env.LOG_LEVEL || 'info';
    this.prefix = options.prefix || '';
    this.enableColors = options.enableColors !== false;
    
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3,
      trace: 4
    };

    this.colors = {
      error: '\x1b[31m',
      warn: '\x1b[33m',
      info: '\x1b[36m',
      debug: '\x1b[35m',
      trace: '\x1b[90m',
      reset: '\x1b[0m'
    };
  }

  _shouldLog(level) {
    return this.levels[level] <= this.levels[this.level];
  }

  _format(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const color = this.enableColors ? this.colors[level] : '';
    const reset = this.enableColors ? this.colors.reset : '';
    const prefix = this.prefix ? `[${this.prefix}] ` : '';
    
    let logMessage = `${color}[${timestamp}] [${level.toUpperCase()}] ${prefix}${message}${reset}`;
    
    if (data !== null && data !== undefined) {
      if (typeof data === 'object') {
        logMessage += `\n${JSON.stringify(data, null, 2)}`;
      } else {
        logMessage += ` ${data}`;
      }
    }
    
    return logMessage;
  }

  error(message, data) {
    if (this._shouldLog('error')) {
      console.error(this._format('error', message, data));
    }
  }

  warn(message, data) {
    if (this._shouldLog('warn')) {
      console.warn(this._format('warn', message, data));
    }
  }

  info(message, data) {
    if (this._shouldLog('info')) {
      console.log(this._format('info', message, data));
    }
  }

  debug(message, data) {
    if (this._shouldLog('debug')) {
      console.log(this._format('debug', message, data));
    }
  }

  trace(message, data) {
    if (this._shouldLog('trace')) {
      console.log(this._format('trace', message, data));
    }
  }

  createChild(prefix) {
    return new Logger({
      level: this.level,
      prefix: this.prefix ? `${this.prefix}:${prefix}` : prefix,
      enableColors: this.enableColors
    });
  }
}

export default Logger;
