# Architecture Overview

## System Design

The Moresie Crawler is a Node.js-based web scraping service designed to extract Korean product information from moresie.1shop.tw and store it in a PostgreSQL database.

## Components

### 1. Configuration Layer (`src/config.ts`)
- Loads environment variables
- Provides centralized configuration for all modules
- Handles database connection strings, crawler settings, and logging levels

### 2. Logging (`src/logger.ts`)
- Uses Pino for high-performance JSON logging
- Includes pretty-printing for development
- Contextual logging throughout the application

### 3. Database Layer (`src/database.ts`)
- PostgreSQL connection pool management
- Product schema definition and initialization
- Upsert operations for deduplication
- Transaction support for batch operations

**Schema:**
```sql
CREATE TABLE products (
  id VARCHAR(255) PRIMARY KEY,
  name TEXT NOT NULL,
  weight_grams INTEGER,
  price DECIMAL(10, 2) NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 4. Crawler (`src/crawler.ts`)
- **Browser Automation**: Uses Playwright Chromium for JavaScript rendering
- **HTML Parsing**: Cheerio for fast DOM traversal
- **Product Extraction**:
  - Searches multiple selector patterns to find products
  - Filters for Korean products using keywords
  - Extracts: name, price, weight, URL
  - Generates unique product IDs
- **Anti-Blocking**:
  - Configurable delays between requests
  - Custom user-agent strings
  - Headless browser operation
  - Graceful error handling

**Extraction Patterns:**
- Product selectors: `.product-item`, `.product`, `[data-product]`, etc.
- Price patterns: NT$, TWD, $, 元, 圓
- Weight patterns: g, gram, kg, 克, 公克, 公斤
- Korean filters: 한국, 韓國, korea, korean

### 5. CLI Interface (`src/cli.ts`)
- Commander.js-based command-line interface
- Commands:
  - `setup-db`: Initialize database schema
  - `crawl`: Run crawler (with optional dry-run)
  - `count`: Get product count

### 6. Scheduler (`src/scheduler.ts`)
- Continuous job execution
- Configurable interval (default: 24 hours)
- Automatic error recovery

### 7. Health Check (`src/health.ts`)
- Database connectivity check
- Product count verification
- JSON health status output

### 8. Main Entry Point (`src/index.ts`)
- Orchestrates crawler execution
- Exports public API
- Handles process lifecycle

## Data Flow

```
┌─────────────────┐
│  CLI / Scheduler│
└────────┬────────┘
         │
         v
┌────────────────┐
│   Initialize   │
│   Database     │
└────────┬───────┘
         │
         v
┌────────────────┐
│   Launch       │
│   Playwright   │
│   Browser      │
└────────┬───────┘
         │
         v
┌────────────────┐
│   Navigate to  │
│   Target URLs  │
└────────┬───────┘
         │
         v
┌────────────────┐
│   Extract HTML │
│   Parse with   │
│   Cheerio      │
└────────┬───────┘
         │
         v
┌────────────────┐
│   Filter for   │
│   Korean       │
│   Products     │
└────────┬───────┘
         │
         v
┌────────────────┐
│   Extract:     │
│   - Name       │
│   - Price      │
│   - Weight     │
│   - ID         │
└────────┬───────┘
         │
         v
┌────────────────┐
│   Upsert to    │
│   Database     │
└────────┬───────┘
         │
         v
┌────────────────┐
│   Close        │
│   Resources    │
└────────────────┘
```

## Error Handling Strategy

1. **Page-Level Errors**: Log and continue to next URL
2. **Product-Level Errors**: Log and skip individual product
3. **Database Errors**: Rollback transaction, log, and fail
4. **Browser Errors**: Log, close browser, and fail

## Scalability Considerations

### Current Design
- Single-threaded crawler
- Sequential page processing
- Suitable for small to medium datasets

### Future Enhancements
- **Parallel Crawling**: Multiple browser instances
- **Queue System**: Redis/RabbitMQ for job distribution
- **Worker Processes**: Separate crawlers and database writers
- **Caching**: Redis for recently crawled products
- **API Layer**: REST/GraphQL endpoint for triggering crawls
- **Monitoring**: Prometheus metrics, Grafana dashboards

## Deployment Options

### 1. Direct Execution
```bash
npm run crawl
```

### 2. Scheduled Cron Job
```bash
0 2 * * * /path/to/crawler/npm run crawl
```

### 3. Docker Container
```bash
docker-compose up
```

### 4. Kubernetes
- Deploy as CronJob for scheduled execution
- ConfigMap for configuration
- Secret for database credentials

### 5. Serverless
- AWS Lambda + EventBridge
- Google Cloud Functions + Cloud Scheduler
- Note: Requires Layer/Package for Playwright

## Security Considerations

- Environment variables for sensitive data
- Database connection string in `.env` (not committed)
- User-agent rotation to avoid detection
- Respect robots.txt (not implemented - add if needed)
- Rate limiting via configurable delays

## Testing Strategy

- Unit tests for extraction patterns
- Integration tests with mock HTML
- End-to-end tests with test database
- Manual testing against target site

## Monitoring & Maintenance

### Logs
- Structured JSON logs via Pino
- Log levels: debug, info, warn, error
- Contextual information for debugging

### Metrics to Track
- Products crawled per run
- Successful vs failed page loads
- Database upsert success rate
- Execution time
- Error rates

### Alerts
- Database connection failures
- Zero products found (potential site change)
- Excessive errors (potential blocking)

## Dependencies

### Production
- `playwright`: Browser automation
- `cheerio`: HTML parsing
- `pg`: PostgreSQL client
- `dotenv`: Environment configuration
- `commander`: CLI framework
- `pino`: Logging

### Development
- `typescript`: Type safety
- `ts-node`: TypeScript execution
- `@types/*`: Type definitions
