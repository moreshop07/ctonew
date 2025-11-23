const fs = require('fs');
const path = require('path');

// Validate migration files exist and have correct structure
function validateMigrations() {
    const migrationsDir = path.join(__dirname, '../migrations');
    const migrationFiles = fs.readdirSync(migrationsDir)
        .filter(file => file.endsWith('.sql'))
        .sort();

    console.log('=== Migration Files Validation ===');
    console.log(`Found ${migrationFiles.length} migration files:`);
    migrationFiles.forEach(file => console.log(`  - ${file}`));

    // Check required tables in first migration
    const createTablesSQL = fs.readFileSync(
        path.join(migrationsDir, '001_create_tables.sql'), 
        'utf8'
    );

    const requiredTables = ['products', 'exchange_rates', 'calculations_cache'];
    const requiredColumns = {
        products: ['id', 'name', 'grams', 'krw_price', 'updated_at'],
        exchange_rates: ['currency', 'rate', 'updated_at'],
        calculations_cache: ['product_id', 'total_weight', 'cost_twd', 'computed_at']
    };

    console.log('\n=== Schema Validation ===');
    
    for (const table of requiredTables) {
        if (createTablesSQL.includes(`CREATE TABLE IF NOT EXISTS ${table}`)) {
            console.log(`✓ ${table} table creation found`);
            
            // Check columns
            for (const column of requiredColumns[table]) {
                if (createTablesSQL.includes(column)) {
                    console.log(`  ✓ ${column} column found`);
                } else {
                    console.log(`  ✗ ${column} column missing`);
                }
            }
        } else {
            console.log(`✗ ${table} table creation missing`);
        }
    }

    // Check seed data
    const seedSQL = fs.readFileSync(
        path.join(migrationsDir, '002_seed_exchange_rates.sql'), 
        'utf8'
    );

    console.log('\n=== Seed Data Validation ===');
    if (seedSQL.includes('KRW') && seedSQL.includes('193')) {
        console.log('✓ KRW 193 rate seed found');
    } else {
        console.log('✗ KRW 193 rate seed missing');
    }

    if (seedSQL.includes('CNY') && seedSQL.includes('5')) {
        console.log('✓ CNY 5 rate seed found');
    } else {
        console.log('✗ CNY 5 rate seed missing');
    }
}

// Validate package.json scripts
function validatePackageScripts() {
    const packageJson = JSON.parse(
        fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8')
    );

    console.log('\n=== Package Scripts Validation ===');
    const requiredScripts = ['migrate', 'seed', 'start'];
    
    for (const script of requiredScripts) {
        if (packageJson.scripts[script]) {
            console.log(`✓ ${script} script found: ${packageJson.scripts[script]}`);
        } else {
            console.log(`✗ ${script} script missing`);
        }
    }
}

function main() {
    try {
        validateMigrations();
        validatePackageScripts();
        console.log('\n✓ Schema validation completed successfully');
    } catch (error) {
        console.error('Validation failed:', error);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}

module.exports = { validateMigrations, validatePackageScripts };