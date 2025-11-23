import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { app, prisma } from './index';
import { Decimal } from '@prisma/client';

describe('Cost Calc API', () => {
  beforeAll(async () => {
    // Clean up database before running tests
    await prisma.calculationCache.deleteMany({});
    await prisma.crawlLog.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.exchangeRate.deleteMany({});
  });

  afterAll(async () => {
    // Clean up database after tests
    await prisma.calculationCache.deleteMany({});
    await prisma.crawlLog.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.exchangeRate.deleteMany({});
    await prisma.$disconnect();
  });

  describe('Health Check', () => {
    it('should return ok status', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
    });
  });

  describe('GET /products', () => {
    beforeEach(async () => {
      // Insert test products
      await prisma.product.deleteMany({});
      await prisma.product.create({
        data: {
          id: 1,
          name: 'Product A',
          grams: new Decimal('500.00'),
          krwPrice: new Decimal('10000.00'),
        },
      });
      await prisma.product.create({
        data: {
          id: 2,
          name: 'Product B',
          grams: new Decimal('1000.00'),
          krwPrice: new Decimal('20000.00'),
        },
      });
    });

    it('should search products by name', async () => {
      const response = await request(app).get('/products?query=Product A');
      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].name).toBe('Product A');
    });

    it('should search products by name case insensitive', async () => {
      const response = await request(app).get('/products?query=product b');
      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].name).toBe('Product B');
    });

    it('should search products by ID', async () => {
      const response = await request(app).get('/products?query=1');
      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].id).toBe(1);
    });

    it('should require query parameter', async () => {
      const response = await request(app).get('/products');
      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('POST /exchange-rates', () => {
    it('should update KRW exchange rate', async () => {
      const response = await request(app)
        .post('/exchange-rates')
        .send({ krw: 200.5 });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Exchange rates updated and cache cleared');

      // Verify the rate was updated
      const rate = await prisma.exchangeRate.findUnique({
        where: { currency: 'KRW' },
      });
      expect(rate?.rate).toEqual(new Decimal('200.5'));
    });

    it('should update CNY exchange rate', async () => {
      const response = await request(app)
        .post('/exchange-rates')
        .send({ cny: 6.5 });

      expect(response.status).toBe(200);

      // Verify the rate was updated
      const rate = await prisma.exchangeRate.findUnique({
        where: { currency: 'CNY' },
      });
      expect(rate?.rate).toEqual(new Decimal('6.5'));
    });

    it('should update both KRW and CNY rates', async () => {
      const response = await request(app)
        .post('/exchange-rates')
        .send({ krw: 210.0, cny: 7.0 });

      expect(response.status).toBe(200);
      expect(response.body.rates).toHaveLength(2);
    });

    it('should clear calculations cache on rate update', async () => {
      // Insert a cache entry first
      await prisma.calculationCache.create({
        data: {
          productId: 1,
          totalWeight: new Decimal('500.00'),
          costTwd: new Decimal('50.00'),
        },
      });

      const response = await request(app)
        .post('/exchange-rates')
        .send({ krw: 220.0 });

      expect(response.status).toBe(200);

      // Verify cache was cleared
      const cacheCount = await prisma.calculationCache.count();
      expect(cacheCount).toBe(0);
    });

    it('should require at least one rate', async () => {
      const response = await request(app).post('/exchange-rates').send({});
      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('POST /calculate', () => {
    beforeEach(async () => {
      // Set up test data
      await prisma.exchangeRate.deleteMany({});
      await prisma.product.deleteMany({});
      await prisma.calculationCache.deleteMany({});

      // Create exchange rates
      await prisma.exchangeRate.create({
        data: {
          currency: 'KRW',
          rate: new Decimal('193.00'),
        },
      });
      await prisma.exchangeRate.create({
        data: {
          currency: 'CNY',
          rate: new Decimal('5.00'),
        },
      });

      // Create test products
      await prisma.product.create({
        data: {
          id: 1,
          name: 'Product 1',
          grams: new Decimal('500.00'),
          krwPrice: new Decimal('10000.00'),
        },
      });
      await prisma.product.create({
        data: {
          id: 2,
          name: 'Product 2',
          grams: new Decimal('1000.00'),
          krwPrice: new Decimal('20000.00'),
        },
      });
    });

    it('should calculate cost for single product', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          productIds: [1],
          quantities: [1],
        });

      expect(response.status).toBe(200);
      expect(response.body.totalGrams).toBe(500);
      expect(response.body.krwCost).toBe(10000);
      expect(response.body.shipping).toBe(2300); // (500/1000) * 4600
      expect(response.body.averageCostTwd).toBe(0.16);
      expect(response.body.finalTwd).toBeDefined();
      expect(response.body.exchangeRates).toBeDefined();
    });

    it('should calculate cost for multiple products', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          productIds: [1, 2],
          quantities: [1, 1],
        });

      expect(response.status).toBe(200);
      expect(response.body.totalGrams).toBe(1500); // 500 + 1000
      expect(response.body.krwCost).toBe(30000); // 10000 + 20000
      expect(response.body.shipping).toBe(6900); // (1500/1000) * 4600
      expect(response.body.averageCostTwd).toBe(0.32); // 0.16 * 2 units
    });

    it('should handle multiple quantities correctly', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          productIds: [1],
          quantities: [2],
        });

      expect(response.status).toBe(200);
      expect(response.body.totalGrams).toBe(1000); // 500 * 2
      expect(response.body.krwCost).toBe(20000); // 10000 * 2
      expect(response.body.shipping).toBe(4600); // (1000/1000) * 4600
      expect(response.body.averageCostTwd).toBe(0.32); // 0.16 * 2
    });

    it('should calculate shipping correctly per kg', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          productIds: [2],
          quantities: [1],
        });

      expect(response.status).toBe(200);
      expect(response.body.totalGrams).toBe(1000);
      expect(response.body.shipping).toBe(4600); // (1000/1000) * 4600
    });

    it('should convert KRW to TWD correctly', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          productIds: [1],
          quantities: [1],
        });

      expect(response.status).toBe(200);
      // Total KRW = 10000 + 2300 = 12300
      // TWD conversion = 12300 / 193 ≈ 63.73
      // Final = 63.73 + 0.16
      const expectedKrwTotal = 10000 + 2300;
      const expectedTwdFromKrw = expectedKrwTotal / 193;
      const expectedFinal = expectedTwdFromKrw + 0.16;

      expect(Math.abs(response.body.finalTwd - expectedFinal)).toBeLessThan(0.01);
    });

    it('should return exchange rates in response', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          productIds: [1],
          quantities: [1],
        });

      expect(response.status).toBe(200);
      expect(response.body.exchangeRates.krw).toBe(193);
      expect(response.body.exchangeRates.cny).toBe(5);
    });

    it('should handle array input for single product', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          productIds: [1],
          quantities: [1],
        });

      expect(response.status).toBe(200);
      expect(response.body.totalGrams).toBe(500);
    });

    it('should require productIds', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          quantities: [1],
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should require quantities', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          productIds: [1],
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should reject mismatched productIds and quantities length', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          productIds: [1, 2],
          quantities: [1],
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('same length');
    });

    it('should reject non-existent product ID', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          productIds: [999],
          quantities: [1],
        });

      expect(response.status).toBe(404);
      expect(response.body.error).toContain('not found');
    });

    it('should handle decimal quantities', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          productIds: [1],
          quantities: [0.5],
        });

      expect(response.status).toBe(200);
      expect(response.body.totalGrams).toBe(250); // 500 * 0.5
      expect(response.body.krwCost).toBe(5000); // 10000 * 0.5
    });

    it('should handle complex multi-product scenario', async () => {
      const response = await request(app)
        .post('/calculate')
        .send({
          productIds: [1, 2],
          quantities: [2, 3],
        });

      expect(response.status).toBe(200);
      // Product 1: 500 * 2 = 1000g, 10000 * 2 = 20000 KRW
      // Product 2: 1000 * 3 = 3000g, 20000 * 3 = 60000 KRW
      // Total: 4000g, 80000 KRW
      // Shipping: (4000/1000) * 4600 = 18400 KRW
      // Average cost: 0.16 * 5 units = 0.8 TWD
      expect(response.body.totalGrams).toBe(4000);
      expect(response.body.krwCost).toBe(80000);
      expect(response.body.shipping).toBe(18400);
      expect(response.body.averageCostTwd).toBe(0.8);
    });
  });

  describe('Exchange rates and recalculation', () => {
    beforeEach(async () => {
      await prisma.exchangeRate.deleteMany({});
      await prisma.product.deleteMany({});
      await prisma.calculationCache.deleteMany({});

      await prisma.exchangeRate.create({
        data: {
          currency: 'KRW',
          rate: new Decimal('193.00'),
        },
      });
      await prisma.exchangeRate.create({
        data: {
          currency: 'CNY',
          rate: new Decimal('5.00'),
        },
      });

      await prisma.product.create({
        data: {
          id: 1,
          name: 'Test Product',
          grams: new Decimal('500.00'),
          krwPrice: new Decimal('10000.00'),
        },
      });
    });

    it('should update final cost when exchange rate changes', async () => {
      // Initial calculation
      const calc1 = await request(app)
        .post('/calculate')
        .send({
          productIds: [1],
          quantities: [1],
        });

      // Update exchange rate
      await request(app)
        .post('/exchange-rates')
        .send({ krw: 400.0 });

      // Recalculate with new rate
      const calc2 = await request(app)
        .post('/calculate')
        .send({
          productIds: [1],
          quantities: [1],
        });

      expect(calc2.body.exchangeRates.krw).toBe(400);
      // Final TWD should be different with the new rate
      expect(calc2.body.finalTwd).not.toBe(calc1.body.finalTwd);
    });

    it('should maintain calculation structure after rate update', async () => {
      // Update exchange rate
      const rateUpdate = await request(app)
        .post('/exchange-rates')
        .send({ krw: 250.0, cny: 6.0 });

      expect(rateUpdate.status).toBe(200);

      // Calculate after rate update
      const calc = await request(app)
        .post('/calculate')
        .send({
          productIds: [1],
          quantities: [1],
        });

      expect(calc.status).toBe(200);
      expect(calc.body.totalGrams).toBe(500);
      expect(calc.body.krwCost).toBe(10000);
      expect(calc.body.shipping).toBe(2300);
      expect(calc.body.exchangeRates.krw).toBe(250);
      expect(calc.body.exchangeRates.cny).toBe(6);
    });
  });

  describe('GET /api/rates', () => {
    beforeEach(async () => {
      await prisma.exchangeRate.deleteMany({});
      await prisma.exchangeRate.create({
        data: {
          currency: 'KRW',
          rate: new Decimal('193.00'),
        },
      });
    });

    it('should return all exchange rates', async () => {
      const response = await request(app).get('/api/rates');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should return specific currency rate', async () => {
      const response = await request(app).get('/api/rates/KRW');
      expect(response.status).toBe(200);
      expect(response.body.currency).toBe('KRW');
    });

    it('should return 404 for non-existent currency', async () => {
      const response = await request(app).get('/api/rates/USD');
      expect(response.status).toBe(404);
    });
  });
});
