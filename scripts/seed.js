require('dotenv').config();
const { Client } = require('pg');

async function seedDatabase() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/cost_calculator'
    });

    try {
        await client.connect();
        console.log('Connected to database');

        // Seed exchange rates if they don't exist
        const seedRates = [
            { currency: 'KRW', rate: 193.000000 },
            { currency: 'CNY', rate: 5.000000 }
        ];

        for (const rate of seedRates) {
            await client.query(`
                INSERT INTO exchange_rates (currency, rate, updated_at) 
                VALUES ($1, $2, CURRENT_TIMESTAMP)
                ON CONFLICT (currency) 
                DO UPDATE SET 
                    rate = EXCLUDED.rate,
                    updated_at = CURRENT_TIMESTAMP
            `, [rate.currency, rate.rate]);
            
            console.log(`✓ Seeded ${rate.currency} exchange rate: ${rate.rate}`);
        }

        console.log('Database seeding completed successfully');
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    } finally {
        await client.end();
    }
}

if (require.main === module) {
    seedDatabase();
}

module.exports = { seedDatabase };