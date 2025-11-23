import 'dotenv/config';
import express from 'express';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

app.use(express.json());

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', environment: NODE_ENV });
});

// Exchange rates endpoint
app.get('/api/rates', async (_req, res) => {
  try {
    const rates = await prisma.exchangeRate.findMany();
    res.json(rates);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch rates' });
  }
});

app.get('/api/rates/:currency', async (req, res) => {
  try {
    const rate = await prisma.exchangeRate.findUnique({
      where: { currency: req.params.currency.toUpperCase() },
    });
    if (!rate) {
      return res.status(404).json({ error: 'Rate not found' });
    }
    res.json(rate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch rate' });
  }
});

// Crawl logs endpoint
app.get('/api/logs', async (_req, res) => {
  try {
    const logs = await prisma.crawlLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

const start = async () => {
  try {
    app.listen(PORT, () => {
      console.log(`✓ Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();
