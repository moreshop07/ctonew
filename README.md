# Cost Calculator Database Schema

This project provides the database schema for managing products, exchange rates, and cost calculations.

## Database Schema

### Tables

#### `products`
- `id` (SERIAL PRIMARY KEY) - Unique identifier
- `name` (VARCHAR(255) NOT NULL) - Product name
- `grams` (DECIMAL(10,2) NOT NULL) - Weight in grams
- `krw_price` (DECIMAL(12,2) NOT NULL) - Price in Korean Won
- `updated_at` (TIMESTAMP WITH TIME ZONE) - Last update timestamp

#### `exchange_rates`
- `currency` (VARCHAR(3) PRIMARY KEY) - Currency code (ISO 4217)
- `rate` (DECIMAL(10,6) NOT NULL) - Exchange rate to base currency
- `updated_at` (TIMESTAMP WITH TIME ZONE) - Last update timestamp

#### `calculations_cache` (optional)
- `id` (SERIAL PRIMARY KEY) - Unique identifier
- `product_id` (INTEGER NOT NULL) - Foreign key to products
- `total_weight` (DECIMAL(10,2) NOT NULL) - Total weight for calculation
- `cost_twd` (DECIMAL(12,2) NOT NULL) - Calculated cost in TWD
- `computed_at` (TIMESTAMP WITH TIME ZONE) - When calculation was performed
- UNIQUE constraint on (product_id, total_weight)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your database connection string
```

3. Run migrations:
```bash
npm run migrate
```

4. Seed initial exchange rates:
```bash
npm run seed
```

Or run everything at once:
```bash
npm start
```

## Default Exchange Rates

The system seeds the following default exchange rates:
- KRW: 193.000000
- CNY: 5.000000

## Usage

The `lib/db.js` module provides a Database class with methods for:

- Products: `createProduct`, `getProduct`, `getAllProducts`, `updateProduct`, `deleteProduct`
- Exchange Rates: `getExchangeRate`, `getAllExchangeRates`, `updateExchangeRate`
- Cache: `getCachedCalculation`, `cacheCalculation`

Example:
```javascript
const Database = require('./lib/db');
const db = new Database();

await db.connect();
const product = await db.createProduct('Widget', 150.0, 7500.00);
const rates = await db.getAllExchangeRates();
await db.disconnect();
```