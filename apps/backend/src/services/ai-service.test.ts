import { describe, it, expect } from 'vitest';
import { aiService } from './ai-service';

describe('AI Service', () => {
  describe('generateContent', () => {
    it('should return mock response when LLM API key is not configured', async () => {
      const prompt = 'test prompt';
      const result = await aiService.generateContent(prompt);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });
  });

  describe('processData', () => {
    it('should process data and return result', async () => {
      const data = { test: 'value' };
      const result = await aiService.processData(data);
      expect(result).toHaveProperty('processed', true);
      expect(result).toHaveProperty('originalData', data);
      expect(result).toHaveProperty('timestamp');
    });
  });
});
