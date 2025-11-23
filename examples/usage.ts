import { database, Crawler, logger } from '../src/index';

async function example() {
  const crawler = new Crawler();

  try {
    logger.info('Example: Setting up database...');
    await database.initialize();

    logger.info('Example: Initializing crawler...');
    await crawler.initialize();

    logger.info('Example: Crawling products...');
    const products = await crawler.crawlKoreanProducts();

    logger.info({ count: products.length }, 'Example: Products found');

    if (products.length > 0) {
      logger.info('Example: First product:', products[0]);

      logger.info('Example: Saving to database...');
      await database.upsertProducts(products);

      const totalCount = await database.getProductCount();
      logger.info({ totalCount }, 'Example: Total products in database');
    }

    await crawler.close();
    await database.close();
    logger.info('Example completed successfully');
  } catch (error) {
    logger.error({ error }, 'Example failed');
    await crawler.close();
    await database.close();
    process.exit(1);
  }
}

example();
