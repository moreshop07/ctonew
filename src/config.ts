import dotenv from 'dotenv';

dotenv.config();

export const config = {
  database: {
    url: process.env.DATABASE_URL || 'postgresql://localhost:5432/moresie_db',
  },
  crawler: {
    targetUrl: process.env.TARGET_URL || 'https://moresie.1shop.tw',
    delayMs: parseInt(process.env.CRAWL_DELAY_MS || '2000', 10),
    userAgent: process.env.USER_AGENT || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    headless: process.env.HEADLESS !== 'false',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};
