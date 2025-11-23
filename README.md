# Moresie Crawler

A web crawler service for scraping Korean products from moresie.1shop.tw.

> **Note**: The target URL is configured in `src/config.ts`. The default is `https://moresie.1shop.tw`. If you need to target a different domain (e.g., .kr, .com), you can modify the `targetUrl` in the config or set the `TARGET_URL` environment variable.

## Features

- Scrapes product listings from moresie.1shop.tw
- Extracts product name, ID, weight (grams), and price
- Stores data in PostgreSQL with automatic deduplication (upsert by product ID)
- CLI interface for easy execution
- Configurable delays and user-agent to avoid blocking
- Comprehensive error logging
- Built with Node.js, TypeScript, Playwright, and Cheerio

## Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

## Installation

```bash
npm install
```

## Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/moresie_db
LOG_LEVEL=info
CRAWL_DELAY_MS=2000
USER_AGENT=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36
```

## Usage

### Setup Database

Initialize the database schema:

```bash
npm run setup-db
```

### Run Crawler

Crawl Korean products and save to database:

```bash
npm run crawl
```

Or using the built version:

```bash
npm run build
npm start
```

### Additional CLI Commands

Get product count:

```bash
npx ts-node src/cli.ts count
```

Dry run (crawl without saving):

```bash
npx ts-node src/cli.ts crawl --dry-run
```

## Database Schema

The crawler creates a `products` table with the following structure:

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

## Architecture

- **src/config.ts** - Configuration management
- **src/logger.ts** - Logging setup with Pino
- **src/database.ts** - Database operations and schema
- **src/crawler.ts** - Web scraping logic with Playwright and Cheerio
- **src/cli.ts** - Command-line interface
- **src/index.ts** - Main entry point

## Anti-Blocking Features

- Configurable delay between requests (default: 2 seconds)
- Custom user-agent support
- Headless browser with Playwright
- Graceful error handling and retry logic

## Development

Run in development mode:

```bash
npm run dev
```

Build TypeScript:

```bash
npm run build
```

## Error Handling

The crawler includes comprehensive error logging:
- Failed page loads are logged and skipped
- Invalid products (missing price or name) are skipped
- Database errors are logged with full context
- Browser errors are caught and logged

## Scheduled Execution

To run the crawler on a schedule, you can:

1. Use cron (Linux/Mac):
```bash
# Run every day at 2 AM
0 2 * * * cd /path/to/moresie-crawler && npm run crawl
```

2. Use Windows Task Scheduler

3. Use a process manager like PM2:
```bash
pm2 start src/index.ts --name moresie-crawler --cron "0 2 * * *"
```

## License

MIT
