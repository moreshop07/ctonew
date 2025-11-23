-- Seed default exchange rates
INSERT INTO exchange_rates (currency, rate, updated_at) 
VALUES 
    ('KRW', 193.000000, CURRENT_TIMESTAMP),
    ('CNY', 5.000000, CURRENT_TIMESTAMP)
ON CONFLICT (currency) 
DO UPDATE SET 
    rate = EXCLUDED.rate,
    updated_at = CURRENT_TIMESTAMP;