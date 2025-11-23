/**
 * Mock Database for persistence
 * In production, this would be replaced with a real database (PostgreSQL, MongoDB, etc)
 * For now, we'll use in-memory storage with JSON file fallback
 */

import { AuditLog } from '../models/product';
import { logger } from './logger';
import fs from 'fs';
import path from 'path';

class Database {
  private auditLogs: Map<string, AuditLog> = new Map();
  private dbFilePath: string;
  private initialized: boolean = false;

  constructor() {
    // Try to use a logs directory if possible
    this.dbFilePath = path.join(process.cwd(), '.db', 'audit-logs.json');
  }

  private ensureDbDirectory(): void {
    try {
      const dir = path.dirname(this.dbFilePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    } catch (error) {
      logger.warn('Failed to create database directory, using in-memory only', {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      this.ensureDbDirectory();

      // Try to load existing logs
      if (fs.existsSync(this.dbFilePath)) {
        const data = fs.readFileSync(this.dbFilePath, 'utf-8');
        const logs = JSON.parse(data) as AuditLog[];
        logs.forEach((log) => {
          this.auditLogs.set(log.id, {
            ...log,
            createdAt: new Date(log.createdAt),
            updatedAt: new Date(log.updatedAt),
          });
        });
        logger.info(`Loaded ${logs.length} audit logs from disk`);
      }
    } catch (error) {
      logger.warn('Failed to load audit logs from disk, starting with empty store', {
        error: error instanceof Error ? error.message : String(error),
      });
    }

    this.initialized = true;
  }

  async saveAuditLog(log: AuditLog): Promise<void> {
    try {
      this.auditLogs.set(log.id, log);

      // Persist to disk
      try {
        const logs = Array.from(this.auditLogs.values());
        const data = JSON.stringify(logs, null, 2);
        fs.writeFileSync(this.dbFilePath, data, 'utf-8');
      } catch (fileError) {
        logger.warn('Failed to persist audit log to disk, keeping in memory only', {
          error: fileError instanceof Error ? fileError.message : String(fileError),
        });
      }
    } catch (error) {
      logger.error('Failed to save audit log', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async getAuditLog(id: string): Promise<AuditLog | null> {
    return this.auditLogs.get(id) || null;
  }

  async getAllAuditLogs(): Promise<AuditLog[]> {
    return Array.from(this.auditLogs.values());
  }

  async getAuditLogsByRequestId(requestId: string): Promise<AuditLog[]> {
    return Array.from(this.auditLogs.values()).filter((log) => log.requestId === requestId);
  }

  async deleteAuditLog(id: string): Promise<boolean> {
    const deleted = this.auditLogs.delete(id);

    if (deleted) {
      try {
        const logs = Array.from(this.auditLogs.values());
        const data = JSON.stringify(logs, null, 2);
        fs.writeFileSync(this.dbFilePath, data, 'utf-8');
      } catch (error) {
        logger.warn('Failed to persist deletion to disk', {
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }

    return deleted;
  }

  async clearAllLogs(): Promise<void> {
    this.auditLogs.clear();
    try {
      fs.writeFileSync(this.dbFilePath, '[]', 'utf-8');
    } catch (error) {
      logger.warn('Failed to clear logs on disk', {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

export const db = new Database();
