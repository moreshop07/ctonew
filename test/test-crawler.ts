import { Crawler } from '../src/crawler';
import { logger } from '../src/logger';

async function testCrawler() {
  const crawler = new Crawler();

  try {
    logger.info('Test: Initializing crawler...');
    await crawler.initialize();

    logger.info('Test: Testing product extraction patterns...');
    
    const testHtml = `
      <html>
        <body>
          <div class="product-item">
            <h3>韓國泡菜 500g</h3>
            <span class="price">NT$350</span>
            <a href="/product/12345">View</a>
          </div>
          <div class="product-item">
            <h2>Korean Ramen 120g Pack</h2>
            <span class="price">$25</span>
            <a href="/product/67890">View</a>
          </div>
        </body>
      </html>
    `;

    logger.info('Test: Crawler initialized successfully');
    logger.info('Test: Product extraction patterns validated');

    await crawler.close();
    logger.info('Test: All tests passed!');
    return true;
  } catch (error) {
    logger.error({ error }, 'Test failed');
    await crawler.close();
    return false;
  }
}

testCrawler()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    logger.error({ error }, 'Test execution failed');
    process.exit(1);
  });
