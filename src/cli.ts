#!/usr/bin/env node

import { Command } from 'commander';
import { database } from './database';
import { Crawler } from './crawler';
import { logger } from './logger';

const program = new Command();

program
  .name('moresie-crawler')
  .description('CLI tool for crawling moresie.1shop.tw Korean products')
  .version('1.0.0');

program
  .command('setup-db')
  .description('Initialize the database schema')
  .action(async () => {
    try {
      logger.info('Setting up database...');
      await database.initialize();
      logger.info('Database setup completed successfully');
      process.exit(0);
    } catch (error) {
      logger.error({ error }, 'Failed to setup database');
      process.exit(1);
    }
  });

program
  .command('crawl')
  .description('Crawl Korean products from moresie.1shop.tw')
  .option('-d, --dry-run', 'Run without saving to database')
  .action(async (options) => {
    const crawler = new Crawler();

    try {
      logger.info('Starting crawl...');

      await database.initialize();

      await crawler.initialize();

      const products = await crawler.crawlKoreanProducts();

      logger.info({ count: products.length }, 'Crawl completed');

      if (products.length === 0) {
        logger.warn('No products found');
        await crawler.close();
        await database.close();
        process.exit(0);
      }

      if (options.dryRun) {
        logger.info('Dry run - not saving to database');
        logger.info({ products }, 'Products found');
      } else {
        logger.info('Saving products to database...');
        await database.upsertProducts(products);
        
        const totalCount = await database.getProductCount();
        logger.info({ totalCount }, 'Database updated successfully');
      }

      await crawler.close();
      await database.close();
      process.exit(0);
    } catch (error) {
      logger.error({ error }, 'Crawl failed');
      await crawler.close();
      await database.close();
      process.exit(1);
    }
  });

program
  .command('count')
  .description('Get the count of products in the database')
  .action(async () => {
    try {
      await database.initialize();
      const count = await database.getProductCount();
      logger.info({ count }, 'Total products in database');
      await database.close();
      process.exit(0);
    } catch (error) {
      logger.error({ error }, 'Failed to get product count');
      await database.close();
      process.exit(1);
    }
  });

program.parse();
