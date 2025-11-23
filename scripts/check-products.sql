-- Check total product count
SELECT COUNT(*) as total_products FROM products;

-- View recent products
SELECT id, name, weight_grams, price, updated_at 
FROM products 
ORDER BY updated_at DESC 
LIMIT 10;

-- Products by price range
SELECT 
  CASE 
    WHEN price < 100 THEN 'Under 100'
    WHEN price < 500 THEN '100-500'
    WHEN price < 1000 THEN '500-1000'
    ELSE 'Over 1000'
  END as price_range,
  COUNT(*) as count
FROM products
GROUP BY price_range
ORDER BY 
  CASE 
    WHEN price < 100 THEN 1
    WHEN price < 500 THEN 2
    WHEN price < 1000 THEN 3
    ELSE 4
  END;

-- Products with weight information
SELECT 
  COUNT(*) as total,
  COUNT(weight_grams) as with_weight,
  ROUND(COUNT(weight_grams)::numeric / COUNT(*)::numeric * 100, 2) as percentage_with_weight
FROM products;
