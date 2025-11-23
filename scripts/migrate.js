const fs = require('fs');
const path = require('path');
require('dotenv').config();

const { Client } = require('pg');

async function runMigrations() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/cost_calculator'
    });

    try {
        await client.connect();
        console.log('Connected to database');

        // Create migrations table if it doesn't exist
        await client.query(`
            CREATE TABLE IF NOT EXISTS migrations (
                id SERIAL PRIMARY KEY,
                filename VARCHAR(255) NOT NULL UNIQUE,
                executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Get migration files
        const migrationsDir = path.join(__dirname, '../migrations');
        const migrationFiles = fs.readdirSync(migrationsDir)
            .filter(file => file.endsWith('.sql'))
            .sort();

        // Get executed migrations
        const executedResult = await client.query('SELECT filename FROM migrations');
        const executedMigrations = new Set(executedResult.rows.map(row => row.filename));

        // Run pending migrations
        for (const file of migrationFiles) {
            if (!executedMigrations.has(file)) {
                console.log(`Running migration: ${file}`);
                
                const migrationSQL = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
                await client.query('BEGIN');
                
                try {
                    await client.query(migrationSQL);
                    await client.query(
                        'INSERT INTO migrations (filename) VALUES ($1)',
                        [file]
                    );
                    await client.query('COMMIT');
                    console.log(`✓ Migration ${file} completed`);
                } catch (error) {
                    await client.query('ROLLBACK');
                    throw error;
                }
            } else {
                console.log(`- Migration ${file} already executed`);
            }
        }

        console.log('All migrations completed successfully');
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    } finally {
        await client.end();
    }
}

if (require.main === module) {
    runMigrations();
}

module.exports = { runMigrations };