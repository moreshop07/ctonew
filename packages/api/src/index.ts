import 'dotenv/config';
import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { Decimal } from 'decimal.js';

export const app = express();
export const prisma = new PrismaClient();

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

app.use(express.json());

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', environment: NODE_ENV });
});

// Products search endpoint
app.get('/products', async (req: Request, res: Response) => {
  try {
    const query = req.query.query as string | undefined;

    if (!query) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    const products = await prisma.product.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { id: isNaN(Number(query)) ? undefined : Number(query) },
        ],
      },
    });

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to search products' });
  }
});

// Get exchange rates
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

// Update exchange rates and trigger recalculation
app.post('/exchange-rates', async (req: Request, res: Response) => {
  try {
    const { krw, cny } = req.body;

    if (!krw && !cny) {
      return res.status(400).json({ error: 'At least one rate (krw or cny) is required' });
    }

    const updates = [];

    if (krw !== undefined) {
      updates.push(
        prisma.exchangeRate.upsert({
          where: { currency: 'KRW' },
          update: { rate: new Decimal(krw) },
          create: { currency: 'KRW', rate: new Decimal(krw) },
        })
      );
    }

    if (cny !== undefined) {
      updates.push(
        prisma.exchangeRate.upsert({
          where: { currency: 'CNY' },
          update: { rate: new Decimal(cny) },
          create: { currency: 'CNY', rate: new Decimal(cny) },
        })
      );
    }

    const results = await Promise.all(updates);

    // Clear calculations cache to trigger recalculation
    await prisma.calculationCache.deleteMany({});

    res.json({
      message: 'Exchange rates updated and cache cleared',
      rates: results,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update exchange rates' });
  }
});

// Calculate cost
app.post('/calculate', async (req: Request, res: Response) => {
  try {
    const { productIds, quantities } = req.body;

    if (!productIds || !quantities) {
      return res.status(400).json({ error: 'productIds and quantities are required' });
    }

    // Ensure productIds and quantities are arrays
    const ids = Array.isArray(productIds) ? productIds : [productIds];
    const qtys = Array.isArray(quantities) ? quantities : [quantities];

    if (ids.length !== qtys.length) {
      return res.status(400).json({ error: 'productIds and quantities must have the same length' });
    }

    // Fetch all products
    const products = await prisma.product.findMany({
      where: { id: { in: ids } },
    });

    if (products.length !== ids.length) {
      return res.status(404).json({ error: 'One or more products not found' });
    }

    // Fetch exchange rates
    const krwRate = await prisma.exchangeRate.findUnique({ where: { currency: 'KRW' } });
    const cnyRate = await prisma.exchangeRate.findUnique({ where: { currency: 'CNY' } });

    if (!krwRate || !cnyRate) {
      return res.status(500).json({ error: 'Exchange rates not found' });
    }

    // Calculate totals
    let totalGrams = new Decimal(0);
    let totalKrwCost = new Decimal(0);

    for (let i = 0; i < ids.length; i++) {
      const product = products.find((p) => p.id === ids[i]);
      if (!product) continue;

      const quantity = new Decimal(qtys[i]);
      totalGrams = totalGrams.add(product.grams.mul(quantity));
      totalKrwCost = totalKrwCost.add(product.krwPrice.mul(quantity));
    }

    // Calculate shipping: 4600 KRW per kg
    const totalKgWeight = totalGrams.div(1000);
    const shippingCost = totalKgWeight.mul(4600);

    // Total KRW cost including shipping
    const totalKrwWithShipping = totalKrwCost.add(shippingCost);

    // Average cost: 0.16 TWD per unit (fixed fee)
    const averageCostTwd = new Decimal(0.16);
    const totalUnitCount = qtys.reduce((sum: number, q: number) => sum + q, 0);
    const totalAverageCostTwd = averageCostTwd.mul(totalUnitCount);

    // Convert KRW to TWD using exchange rate
    // Assuming: 1 KRW = 1/krwRate TWD (the rate is how many KRW per 1 TWD)
    const krwToTwdConversion = totalKrwWithShipping.div(krwRate.rate);

    // Final TWD = KRW converted to TWD + average cost
    const finalTwd = krwToTwdConversion.add(totalAverageCostTwd);

    res.json({
      totalGrams: parseFloat(totalGrams.toString()),
      krwCost: parseFloat(totalKrwCost.toString()),
      shipping: parseFloat(shippingCost.toString()),
      averageCostTwd: parseFloat(totalAverageCostTwd.toString()),
      finalTwd: parseFloat(finalTwd.toString()),
      exchangeRates: {
        krw: parseFloat(krwRate.rate.toString()),
        cny: parseFloat(cnyRate.rate.toString()),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to calculate cost' });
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

// Crawler endpoint - triggered by Cloud Scheduler
app.post('/api/crawl', async (_req: Request, res: Response) => {
  const startTime = new Date();

  try {
    // Log the crawl attempt
    const logEntry = await prisma.crawlLog.create({
      data: {
        source: 'cloud-scheduler',
        status: 'running',
        message: 'Crawler started',
      },
    });

    // TODO: Implement actual crawler logic
    // This should fetch products from external sources and update the database
    // For now, we'll log a placeholder message

    console.log('🕷️  Crawler job triggered');

    // Update log entry with success
    await prisma.crawlLog.update({
      where: { id: logEntry.id },
      data: {
        status: 'completed',
        message: `Crawl completed in ${Date.now() - startTime.getTime()}ms`,
      },
    });

    res.json({
      status: 'success',
      message: 'Crawler job completed',
      duration: `${Date.now() - startTime.getTime()}ms`,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Crawler error:', error);

    // Log the error
    await prisma.crawlLog
      .create({
        data: {
          source: 'cloud-scheduler',
          status: 'failed',
          message: error instanceof Error ? error.message : 'Unknown error occurred',
        },
      })
      .catch(() => {
        // Silently fail if we can't log
      });

    res.status(500).json({
      status: 'error',
      error: 'Crawler job failed',
      duration: `${Date.now() - startTime.getTime()}ms`,
    });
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
