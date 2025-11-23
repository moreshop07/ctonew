import { Pool, PoolClient } from 'pg';
import { config } from './config';
import { logger } from './logger';

export interface Product {
  id: string;
  name: string;
  weight_grams: number | null;
  price: number;
  url: string;
  created_at?: Date;
  updated_at?: Date;
}

class Database {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.database.url,
    });

    this.pool.on('error', (err) => {
      logger.error({ err }, 'Unexpected error on idle client');
    });
  }

  async initialize(): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS products (
          id VARCHAR(255) PRIMARY KEY,
          name TEXT NOT NULL,
          weight_grams INTEGER,
          price DECIMAL(10, 2) NOT NULL,
          url TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await client.query(`
        CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
      `);

      await client.query(`
        CREATE INDEX IF NOT EXISTS idx_products_updated_at ON products(updated_at);
      `);

      logger.info('Database initialized successfully');
    } catch (error) {
      logger.error({ error }, 'Failed to initialize database');
      throw error;
    } finally {
      client.release();
    }
  }

  async upsertProduct(product: Product): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query(
        `
        INSERT INTO products (id, name, weight_grams, price, url, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ON CONFLICT (id)
        DO UPDATE SET
          name = EXCLUDED.name,
          weight_grams = EXCLUDED.weight_grams,
          price = EXCLUDED.price,
          url = EXCLUDED.url,
          updated_at = CURRENT_TIMESTAMP
      `,
        [product.id, product.name, product.weight_grams, product.price, product.url]
      );
    } catch (error) {
      logger.error({ error, product }, 'Failed to upsert product');
      throw error;
    } finally {
      client.release();
    }
  }

  async upsertProducts(products: Product[]): Promise<number> {
    if (products.length === 0) {
      return 0;
    }

    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      for (const product of products) {
        await client.query(
          `
          INSERT INTO products (id, name, weight_grams, price, url, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
          ON CONFLICT (id)
          DO UPDATE SET
            name = EXCLUDED.name,
            weight_grams = EXCLUDED.weight_grams,
            price = EXCLUDED.price,
            url = EXCLUDED.url,
            updated_at = CURRENT_TIMESTAMP
        `,
          [product.id, product.name, product.weight_grams, product.price, product.url]
        );
      }

      await client.query('COMMIT');
      logger.info({ count: products.length }, 'Successfully upserted products');
      return products.length;
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error({ error }, 'Failed to upsert products batch');
      throw error;
    } finally {
      client.release();
    }
  }

  async getProductCount(): Promise<number> {
    const client = await this.pool.connect();
    try {
      const result = await client.query('SELECT COUNT(*) as count FROM products');
      return parseInt(result.rows[0].count, 10);
    } finally {
      client.release();
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
    logger.info('Database connection closed');
  }
}

export const database = new Database();
