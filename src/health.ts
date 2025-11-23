import { database } from './database';
import { logger } from './logger';

export interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  database: 'connected' | 'disconnected';
  timestamp: string;
  productCount?: number;
  error?: string;
}

export async function checkHealth(): Promise<HealthStatus> {
  const health: HealthStatus = {
    status: 'healthy',
    database: 'disconnected',
    timestamp: new Date().toISOString(),
  };

  try {
    await database.initialize();
    health.database = 'connected';

    const count = await database.getProductCount();
    health.productCount = count;

    logger.info({ health }, 'Health check passed');
  } catch (error) {
    health.status = 'unhealthy';
    health.error = error instanceof Error ? error.message : 'Unknown error';
    logger.error({ error, health }, 'Health check failed');
  }

  return health;
}

if (require.main === module) {
  checkHealth()
    .then((health) => {
      console.log(JSON.stringify(health, null, 2));
      process.exit(health.status === 'healthy' ? 0 : 1);
    })
    .catch((error) => {
      console.error('Health check error:', error);
      process.exit(1);
    });
}
