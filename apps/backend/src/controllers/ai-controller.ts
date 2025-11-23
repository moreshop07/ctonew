import { Request, Response } from 'express';
import { aiService } from '../services/ai-service';
import { logger } from '../utils/logger';

export const aiController = {
  async generate(req: Request, res: Response): Promise<void> {
    try {
      const { prompt } = req.body;

      if (!prompt) {
        res.status(400).json({ error: 'Prompt is required' });
        return;
      }

      const result = await aiService.generateContent(prompt);
      res.json({ data: result });
    } catch (error) {
      logger.error('Error in generate controller:', error);
      res.status(500).json({ error: 'Failed to generate content' });
    }
  },

  async process(req: Request, res: Response): Promise<void> {
    try {
      const { data } = req.body;

      if (!data) {
        res.status(400).json({ error: 'Data is required' });
        return;
      }

      const result = await aiService.processData(data);
      res.json({ data: result });
    } catch (error) {
      logger.error('Error in process controller:', error);
      res.status(500).json({ error: 'Failed to process data' });
    }
  },
};
