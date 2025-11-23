require('dotenv').config();
const { Client } = require('pg');

class Database {
    constructor() {
        this.client = new Client({
            connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/cost_calculator'
        });
    }

    async connect() {
        await this.client.connect();
        console.log('Connected to database');
    }

    async disconnect() {
        await this.client.end();
        console.log('Disconnected from database');
    }

    async query(text, params) {
        const result = await this.client.query(text, params);
        return result;
    }

    // Products
    async createProduct(name, grams, krwPrice) {
        const result = await this.query(`
            INSERT INTO products (name, grams, krw_price, updated_at)
            VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
            RETURNING *
        `, [name, grams, krwPrice]);
        return result.rows[0];
    }

    async getProduct(id) {
        const result = await this.query('SELECT * FROM products WHERE id = $1', [id]);
        return result.rows[0];
    }

    async getAllProducts() {
        const result = await this.query('SELECT * FROM products ORDER BY updated_at DESC');
        return result.rows;
    }

    async updateProduct(id, name, grams, krwPrice) {
        const result = await this.query(`
            UPDATE products 
            SET name = $1, grams = $2, krw_price = $3, updated_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING *
        `, [name, grams, krwPrice, id]);
        return result.rows[0];
    }

    async deleteProduct(id) {
        const result = await this.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);
        return result.rows[0];
    }

    // Exchange Rates
    async getExchangeRate(currency) {
        const result = await this.query('SELECT * FROM exchange_rates WHERE currency = $1', [currency]);
        return result.rows[0];
    }

    async getAllExchangeRates() {
        const result = await this.query('SELECT * FROM exchange_rates ORDER BY currency');
        return result.rows;
    }

    async updateExchangeRate(currency, rate) {
        const result = await this.query(`
            INSERT INTO exchange_rates (currency, rate, updated_at)
            VALUES ($1, $2, CURRENT_TIMESTAMP)
            ON CONFLICT (currency)
            DO UPDATE SET 
                rate = EXCLUDED.rate,
                updated_at = CURRENT_TIMESTAMP
            RETURNING *
        `, [currency, rate]);
        return result.rows[0];
    }

    // Calculations Cache
    async getCachedCalculation(productId, totalWeight) {
        const result = await this.query(`
            SELECT * FROM calculations_cache 
            WHERE product_id = $1 AND total_weight = $2
        `, [productId, totalWeight]);
        return result.rows[0];
    }

    async cacheCalculation(productId, totalWeight, costTwd) {
        const result = await this.query(`
            INSERT INTO calculations_cache (product_id, total_weight, cost_twd, computed_at)
            VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
            ON CONFLICT (product_id, total_weight)
            DO UPDATE SET 
                cost_twd = EXCLUDED.cost_twd,
                computed_at = CURRENT_TIMESTAMP
            RETURNING *
        `, [productId, totalWeight, costTwd]);
        return result.rows[0];
    }
}

module.exports = Database;