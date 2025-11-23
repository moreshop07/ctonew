import { runCrawler } from './index';
import { logger } from './logger';

const INTERVAL_HOURS = parseInt(process.env.CRAWL_INTERVAL_HOURS || '24', 10);

async function scheduledCrawl(): Promise<void> {
  logger.info({ intervalHours: INTERVAL_HOURS }, 'Starting scheduled crawler');

  const runJob = async () => {
    try {
      logger.info('Executing scheduled crawl...');
      await runCrawler();
      logger.info('Scheduled crawl completed successfully');
    } catch (error) {
      logger.error({ error }, 'Scheduled crawl failed');
    }
  };

  await runJob();

  setInterval(async () => {
    await runJob();
  }, INTERVAL_HOURS * 60 * 60 * 1000);
}

if (require.main === module) {
  scheduledCrawl().catch((error) => {
    logger.error({ error }, 'Scheduler failed');
    process.exit(1);
  });
}

export { scheduledCrawl };
