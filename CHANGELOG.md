# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2024-11-23

### Added
- Initial release of Moresie Crawler
- Web scraping functionality using Playwright and Cheerio
- PostgreSQL database integration with product schema
- Product extraction for Korean items from moresie.1shop.tw
- Extraction of product name, ID, weight (grams), and price
- Upsert functionality for automatic deduplication
- CLI interface with commands: setup-db, crawl, count
- Scheduler for continuous/periodic crawling
- Health check utility
- Anti-blocking features:
  - Configurable delays between requests
  - Custom user-agent support
  - Headless browser operation
- Comprehensive logging with Pino
- Docker support with docker-compose
- TypeScript support with strict type checking
- Documentation:
  - README with full usage guide
  - QUICKSTART guide for quick setup
  - ARCHITECTURE overview
  - Example scripts

### Features
- Multiple product selector patterns for robustness
- Weight extraction in grams and kilograms
- Price extraction for various formats (NT$, TWD, $, 元)
- Korean product filtering by keywords
- Graceful error handling and recovery
- Transaction support for batch database operations
- Automatic product ID generation from URLs
- Database indexes for optimized queries

### Configuration
- Environment-based configuration via .env
- Configurable crawl delays
- Configurable user-agent strings
- Configurable log levels
- Database URL configuration

### Developer Tools
- TypeScript compilation
- ts-node for development
- Example usage scripts
- SQL query examples
- Health check endpoint
