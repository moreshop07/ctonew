/**
 * Unit tests for API command handler
 * Tests request/response validation and error handling
 */

import { handleCommandRequest, getAuditLogs } from '../api/commands';
import { CommandRequest, CommandResponse } from '../models/product';
import { db } from '../lib/db';

describe('API Command Handler', () => {
  beforeEach(async () => {
    // Clear audit logs before each test
    await db.initialize();
    await db.clearAllLogs();
  });

  describe('request validation', () => {
    test('should reject request with no body', async () => {
      const response = await handleCommandRequest(null);

      expect(response.success).toBe(false);
      expect(response.error).toContain('JSON object');
    });

    test('should reject request with no command field', async () => {
      const response = await handleCommandRequest({ language: 'zh' });

      expect(response.success).toBe(false);
      expect(response.error).toBeTruthy();
      expect(response.error?.toLocaleLowerCase()).toContain('command');
    });

    test('should reject request with empty command', async () => {
      const response = await handleCommandRequest({ command: '' });

      expect(response.success).toBe(false);
      expect(response.error).toBeTruthy();
    });

    test('should reject request with command too long', async () => {
      const longCommand = 'a'.repeat(2001);
      const response = await handleCommandRequest({ command: longCommand });

      expect(response.success).toBe(false);
      expect(response.error).toContain('too long');
    });

    test('should accept valid request with only command', async () => {
      const response = await handleCommandRequest({
        command: '上架新商品 測試 售價 $99',
      });

      expect(response.metadata).toBeDefined();
      expect(response.metadata.requestId).toBeTruthy();
    });

    test('should accept valid request with language field', async () => {
      const response = await handleCommandRequest({
        command: '上架新商品 測試 售價 $99',
        language: 'zh-TW',
      });

      expect(response.metadata).toBeDefined();
      expect(response.metadata.requestId).toBeTruthy();
    });
  });

  describe('response format', () => {
    test('should return proper response structure on success', async () => {
      const response = await handleCommandRequest({
        command: '上架新商品 測試商品 售價 $99',
      });

      expect(response).toHaveProperty('success');
      expect(response).toHaveProperty('metadata');
      expect(response.metadata).toHaveProperty('timestamp');
      expect(response.metadata).toHaveProperty('requestId');
      expect(response.metadata).toHaveProperty('processingTimeMs');
    });

    test('should return proper response structure on failure', async () => {
      const response = await handleCommandRequest({
        command: '無效命令沒有價格',
      });

      expect(response).toHaveProperty('success');
      expect(response).toHaveProperty('metadata');
      expect(response.metadata).toHaveProperty('requestId');
      // When not successful, error should be present
      if (!response.success) {
        expect(response).toHaveProperty('error');
      }
    });

    test('should include extracted data on success', async () => {
      const response = await handleCommandRequest({
        command: '上架新商品 精華液 分類 保養品 售價 $199',
      });

      expect(response.success).toBe(true);
      expect(response.data).toBeDefined();
      expect(response.data?.name).toBeTruthy();
      expect(response.data?.salePrice).toBeTruthy();
      expect(response.data?.category).toBeTruthy();
      expect(response.data?.confidence).toBeTruthy();
    });

    test('should include proper timestamp format', async () => {
      const response = await handleCommandRequest({
        command: '上架新商品 測試 售價 $99',
      });

      expect(response.metadata.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    test('should include processing time', async () => {
      const response = await handleCommandRequest({
        command: '上架新商品 測試 售價 $99',
      });

      expect(typeof response.metadata.processingTimeMs).toBe('number');
      expect(response.metadata.processingTimeMs).toBeGreaterThanOrEqual(0);
    });
  });

  describe('successful extraction', () => {
    test('should extract product from typical command', async () => {
      const response = await handleCommandRequest({
        command: '上架新商品 維生素C 1000mg 售價 $99 原價 $199',
      });

      expect(response.success).toBe(true);
      expect(response.data?.name).toContain('維生素C');
      expect(response.data?.salePrice).toBe(99);
      expect(response.data?.originalPrice).toBe(199);
      expect(response.data?.confidence).toBeGreaterThan(0);
    });

    test('should generate unique request IDs', async () => {
      const response1 = await handleCommandRequest({
        command: '上架新商品 商品1 售價 $99',
      });

      const response2 = await handleCommandRequest({
        command: '上架新商品 商品2 售價 $99',
      });

      expect(response1.metadata.requestId).not.toBe(response2.metadata.requestId);
    });
  });

  describe('error handling', () => {
    test('should handle extraction failure gracefully', async () => {
      const response = await handleCommandRequest({
        command: '這是一個不包含價格的文本',
      });

      expect(response.success).toBe(false);
      expect(response.error).toBeTruthy();
      expect(response.metadata.requestId).toBeTruthy();
    });

    test('should include error message in response when extraction fails', async () => {
      const response = await handleCommandRequest({
        command: '這個命令沒有包含任何價格信息',
      });

      // This command will likely fail to extract price
      if (!response.success) {
        expect(response.error).toBeTruthy();
        expect(typeof response.error).toBe('string');
      }
    });

    test('should not expose sensitive internal errors', async () => {
      const response = await handleCommandRequest({
        command: '上架新商品 商品 售價 $99',
      });

      // Error message should not contain stack traces or implementation details
      if (!response.success) {
        expect(response.error).not.toMatch(/at /);
      }
    });
  });

  describe('persistence', () => {
    test('should persist successful extraction to audit log', async () => {
      await handleCommandRequest({
        command: '上架新商品 審計測試商品 售價 $299',
      });

      const logs = await getAuditLogs();
      expect(logs.length).toBeGreaterThan(0);

      const latestLog = logs[logs.length - 1];
      expect(latestLog.rawInput).toContain('審計測試商品');
      expect(latestLog.extractedData).toBeTruthy();
    });

    test('should persist failed extraction to audit log', async () => {
      const response = await handleCommandRequest({
        command: '無效命令',
      });

      const logs = await getAuditLogs(response.metadata.requestId);
      expect(logs.length).toBeGreaterThan(0);

      const log = logs[0];
      expect(log.error).toBeTruthy();
      expect(log.extractedData).toBeNull();
    });

    test('should retrieve audit logs by request ID', async () => {
      const response = await handleCommandRequest({
        command: '上架新商品 檢索測試 售價 $199',
      });

      const logs = await getAuditLogs(response.metadata.requestId);
      expect(logs.length).toBe(1);
      expect(logs[0].requestId).toBe(response.metadata.requestId);
    });

    test('should track parsing steps in audit log', async () => {
      const response = await handleCommandRequest({
        command: '上架新商品 步驟測試 分類 保養品 售價 $199',
      });

      const logs = await getAuditLogs(response.metadata.requestId);
      const log = logs[0];

      expect(log.parsingSteps).toBeDefined();
      expect(log.parsingSteps.length).toBeGreaterThan(0);
    });

    test('should store confidence score in audit log', async () => {
      const response = await handleCommandRequest({
        command: '上架新商品 信心測試 售價 $199',
      });

      const logs = await getAuditLogs(response.metadata.requestId);
      const log = logs[0];

      expect(log.confidence).toBeTruthy();
      expect(typeof log.confidence).toBe('number');
      expect(log.confidence).toBeGreaterThanOrEqual(0);
      expect(log.confidence).toBeLessThanOrEqual(1);
    });

    test('should retrieve all audit logs when no request ID provided', async () => {
      await handleCommandRequest({
        command: '上架新商品 第一個 售價 $99',
      });

      await handleCommandRequest({
        command: '上架新商品 第二個 售價 $199',
      });

      const allLogs = await getAuditLogs();
      expect(allLogs.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('data integrity', () => {
    test('should preserve original input in audit log', async () => {
      const originalCommand = '上架新商品 原始文字測試 售價 $499 原價 $999';
      const response = await handleCommandRequest({
        command: originalCommand,
      });

      const logs = await getAuditLogs(response.metadata.requestId);
      expect(logs[0].rawInput).toBe(originalCommand);
    });

    test('should include extracted fields in response and audit log', async () => {
      const response = await handleCommandRequest({
        command: '上架新商品 完整欄位 分類 保養品 售價 $299 原價 $599 備註 詳細描述',
      });

      expect(response.data?.name).toBeTruthy();
      expect(response.data?.category).toBeTruthy();
      expect(response.data?.salePrice).toBeTruthy();
      expect(response.data?.originalPrice).toBeTruthy();

      const logs = await getAuditLogs(response.metadata.requestId);
      const log = logs[0];

      expect(log.extractedData?.name).toBe(response.data?.name);
      expect(log.extractedData?.category).toBe(response.data?.category);
      expect(log.extractedData?.salePrice).toBe(response.data?.salePrice);
    });
  });
});
