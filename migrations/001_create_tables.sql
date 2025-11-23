-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    grams DECIMAL(10,2) NOT NULL,
    krw_price DECIMAL(12,2) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create exchange_rates table
CREATE TABLE IF NOT EXISTS exchange_rates (
    currency VARCHAR(3) PRIMARY KEY,
    rate DECIMAL(10,6) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create calculations cache table (optional)
CREATE TABLE IF NOT EXISTS calculations_cache (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    total_weight DECIMAL(10,2) NOT NULL,
    cost_twd DECIMAL(12,2) NOT NULL,
    computed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(product_id, total_weight)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_updated_at ON products(updated_at);
CREATE INDEX IF NOT EXISTS idx_exchange_rates_updated_at ON exchange_rates(updated_at);
CREATE INDEX IF NOT EXISTS idx_calculations_cache_product_id ON calculations_cache(product_id);
CREATE INDEX IF NOT EXISTS idx_calculations_cache_computed_at ON calculations_cache(computed_at);