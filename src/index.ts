import { database } from './database';
import { Crawler } from './crawler';
import { logger } from './logger';

export async function runCrawler(): Promise<void> {
  const crawler = new Crawler();

  try {
    logger.info('Starting crawler service...');

    await database.initialize();
    await crawler.initialize();

    const products = await crawler.crawlKoreanProducts();

    if (products.length > 0) {
      await database.upsertProducts(products);
      const totalCount = await database.getProductCount();
      logger.info({ totalCount }, 'Crawl completed successfully');
    } else {
      logger.warn('No products found');
    }

    await crawler.close();
    await database.close();
  } catch (error) {
    logger.error({ error }, 'Crawler service failed');
    await crawler.close();
    await database.close();
    throw error;
  }
}

export { database, Crawler, logger };
export * from './database';

if (require.main === module) {
  runCrawler()
    .then(() => {
      logger.info('Crawler finished');
      process.exit(0);
    })
    .catch((error) => {
      logger.error({ error }, 'Crawler failed with error');
      process.exit(1);
    });
}
