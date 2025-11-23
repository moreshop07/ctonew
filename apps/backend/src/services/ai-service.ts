import { config } from '../config';
import { logger } from '../utils/logger';

export const aiService = {
  async generateContent(prompt: string): Promise<string> {
    logger.info('Generating content with LLM', { prompt });

    if (!config.llm.apiKey) {
      logger.warn('LLM API key not configured');
      return 'Mock response: Content generation requires LLM API configuration';
    }

    return `Generated content based on: ${prompt}`;
  },

  async processData(data: unknown): Promise<unknown> {
    logger.info('Processing data with AI', { data });

    return {
      processed: true,
      originalData: data,
      timestamp: new Date().toISOString(),
    };
  },
};
