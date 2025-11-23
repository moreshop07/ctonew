import dotenv from 'dotenv';

dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.BACKEND_PORT || '4000', 10),
  host: process.env.BACKEND_HOST || '0.0.0.0',
  database: {
    url: process.env.DATABASE_URL || '',
  },
  redis: {
    url: process.env.REDIS_URL || '',
  },
  speech: {
    apiKey: process.env.SPEECH_API_KEY || '',
    apiUrl: process.env.SPEECH_API_URL || '',
    region: process.env.SPEECH_API_REGION || '',
  },
  llm: {
    apiKey: process.env.LLM_API_KEY || '',
    apiUrl: process.env.LLM_API_URL || '',
    model: process.env.LLM_MODEL || 'gpt-4',
    maxTokens: parseInt(process.env.LLM_MAX_TOKENS || '2000', 10),
    temperature: parseFloat(process.env.LLM_TEMPERATURE || '0.7'),
  },
  oneShop: {
    apiKey: process.env.ONESHOP_API_KEY || '',
    apiSecret: process.env.ONESHOP_API_SECRET || '',
    apiUrl: process.env.ONESHOP_API_URL || '',
    merchantId: process.env.ONESHOP_MERCHANT_ID || '',
  },
  cost: {
    apiKey: process.env.COST_API_KEY || '',
    apiUrl: process.env.COST_API_URL || '',
    trackingEnabled: process.env.COST_TRACKING_ENABLED === 'true',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};
