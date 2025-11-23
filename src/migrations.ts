import { Pool } from 'pg';
import { config } from './config';
import { logger } from './logger';

interface Migration {
  version: number;
  name: string;
  up: string;
  down: string;
}

const migrations: Migration[] = [
  {
    version: 1,
    name: 'create_products_table',
    up: `
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(255) PRIMARY KEY,
        name TEXT NOT NULL,
        weight_grams INTEGER,
        price DECIMAL(10, 2) NOT NULL,
        url TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
      CREATE INDEX IF NOT EXISTS idx_products_updated_at ON products(updated_at);
    `,
    down: `
      DROP TABLE IF EXISTS products;
    `,
  },
  {
    version: 2,
    name: 'create_migrations_table',
    up: `
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `,
    down: `
      DROP TABLE IF EXISTS schema_migrations;
    `,
  },
];

class MigrationRunner {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.database.url,
    });
  }

  async ensureMigrationsTable(): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          version INTEGER PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
    } finally {
      client.release();
    }
  }

  async getAppliedMigrations(): Promise<number[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        'SELECT version FROM schema_migrations ORDER BY version'
      );
      return result.rows.map((row) => row.version);
    } finally {
      client.release();
    }
  }

  async applyMigration(migration: Migration): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      
      logger.info({ version: migration.version, name: migration.name }, 'Applying migration');
      await client.query(migration.up);
      
      await client.query(
        'INSERT INTO schema_migrations (version, name) VALUES ($1, $2)',
        [migration.version, migration.name]
      );
      
      await client.query('COMMIT');
      logger.info({ version: migration.version, name: migration.name }, 'Migration applied successfully');
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error({ error, migration }, 'Failed to apply migration');
      throw error;
    } finally {
      client.release();
    }
  }

  async rollbackMigration(migration: Migration): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      
      logger.info({ version: migration.version, name: migration.name }, 'Rolling back migration');
      await client.query(migration.down);
      
      await client.query(
        'DELETE FROM schema_migrations WHERE version = $1',
        [migration.version]
      );
      
      await client.query('COMMIT');
      logger.info({ version: migration.version, name: migration.name }, 'Migration rolled back successfully');
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error({ error, migration }, 'Failed to rollback migration');
      throw error;
    } finally {
      client.release();
    }
  }

  async migrateUp(): Promise<void> {
    await this.ensureMigrationsTable();
    const applied = await this.getAppliedMigrations();
    
    const pending = migrations.filter((m) => !applied.includes(m.version));
    
    if (pending.length === 0) {
      logger.info('No pending migrations');
      return;
    }
    
    logger.info({ count: pending.length }, 'Found pending migrations');
    
    for (const migration of pending) {
      await this.applyMigration(migration);
    }
    
    logger.info('All migrations applied successfully');
  }

  async migrateDown(steps: number = 1): Promise<void> {
    await this.ensureMigrationsTable();
    const applied = await this.getAppliedMigrations();
    
    if (applied.length === 0) {
      logger.info('No migrations to rollback');
      return;
    }
    
    const toRollback = applied.slice(-steps).reverse();
    
    for (const version of toRollback) {
      const migration = migrations.find((m) => m.version === version);
      if (migration) {
        await this.rollbackMigration(migration);
      }
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}

export { MigrationRunner, migrations };

if (require.main === module) {
  const runner = new MigrationRunner();
  const command = process.argv[2] || 'up';
  
  if (command === 'up') {
    runner
      .migrateUp()
      .then(() => {
        logger.info('Migration complete');
        return runner.close();
      })
      .then(() => process.exit(0))
      .catch((error) => {
        logger.error({ error }, 'Migration failed');
        runner.close().then(() => process.exit(1));
      });
  } else if (command === 'down') {
    const steps = parseInt(process.argv[3] || '1', 10);
    runner
      .migrateDown(steps)
      .then(() => {
        logger.info('Rollback complete');
        return runner.close();
      })
      .then(() => process.exit(0))
      .catch((error) => {
        logger.error({ error }, 'Rollback failed');
        runner.close().then(() => process.exit(1));
      });
  }
}
