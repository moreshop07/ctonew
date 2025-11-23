const Database = require('./lib/db');
const { runMigrations } = require('./scripts/migrate');
const { seedDatabase } = require('./scripts/seed');

async function main() {
    const db = new Database();
    
    try {
        // Connect to database
        await db.connect();
        
        // Run migrations
        console.log('Running database migrations...');
        await runMigrations();
        
        // Seed initial data
        console.log('Seeding initial data...');
        await seedDatabase();
        
        // Demonstrate the schema
        console.log('\n=== Database Schema Demo ===');
        
        // Show exchange rates
        const rates = await db.getAllExchangeRates();
        console.log('\nExchange Rates:');
        rates.forEach(rate => {
            console.log(`  ${rate.currency}: ${rate.rate} (updated: ${rate.updated_at})`);
        });
        
        // Create a sample product
        const product = await db.createProduct('Sample Product', 100.50, 5000.00);
        console.log(`\nCreated product: ${product.name} (${product.grams}g, ₩${product.krw_price})`);
        
        // Get all products
        const products = await db.getAllProducts();
        console.log(`\nTotal products: ${products.length}`);
        
        console.log('\n✓ Database schema is ready and working!');
        
    } catch (error) {
        console.error('Application error:', error);
        process.exit(1);
    } finally {
        await db.disconnect();
    }
}

if (require.main === module) {
    main();
}

module.exports = { main };