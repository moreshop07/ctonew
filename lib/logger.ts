/**
 * Logger utility with structured logging for NLU extraction
 */

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  requestId?: string;
}

class Logger {
  private minLevel: LogLevel = LogLevel.INFO;

  setLevel(level: LogLevel): void {
    this.minLevel = level;
  }

  private shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
    return levels.indexOf(level) >= levels.indexOf(this.minLevel);
  }

  private formatLog(entry: LogEntry): string {
    const { timestamp, level, message, context, requestId } = entry;
    const contextStr = context ? ` | ${JSON.stringify(context)}` : '';
    const requestStr = requestId ? ` [${requestId}]` : '';
    return `${timestamp} [${level}]${requestStr}: ${message}${contextStr}`;
  }

  debug(message: string, context?: Record<string, unknown>, requestId?: string): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: LogLevel.DEBUG,
        message,
        context,
        requestId,
      };
      console.debug(this.formatLog(entry));
    }
  }

  info(message: string, context?: Record<string, unknown>, requestId?: string): void {
    if (this.shouldLog(LogLevel.INFO)) {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: LogLevel.INFO,
        message,
        context,
        requestId,
      };
      console.log(this.formatLog(entry));
    }
  }

  warn(message: string, context?: Record<string, unknown>, requestId?: string): void {
    if (this.shouldLog(LogLevel.WARN)) {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: LogLevel.WARN,
        message,
        context,
        requestId,
      };
      console.warn(this.formatLog(entry));
    }
  }

  error(message: string, context?: Record<string, unknown>, requestId?: string): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: LogLevel.ERROR,
        message,
        context,
        requestId,
      };
      console.error(this.formatLog(entry));
    }
  }
}

export const logger = new Logger();
