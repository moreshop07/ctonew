# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js 18 or higher
- PostgreSQL database running
- npm or yarn

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Install Playwright Browsers

```bash
npx playwright install chromium
```

### Step 3: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your PostgreSQL connection string:
```
DATABASE_URL=postgresql://user:password@localhost:5432/moresie_db
```

### Step 4: Setup Database

```bash
npm run setup-db
```

### Step 5: Run the Crawler

```bash
npm run crawl
```

That's it! The crawler will:
1. Visit moresie.1shop.tw
2. Search for Korean products
3. Extract product details (name, ID, weight, price)
4. Save them to your database

## 🐳 Docker Quick Start

If you prefer Docker:

```bash
docker-compose up
```

This will:
- Start PostgreSQL
- Build the crawler
- Setup the database
- Run the crawler automatically

## 📊 Check Results

View product count:
```bash
npx ts-node src/cli.ts count
```

Or connect to your database:
```bash
psql $DATABASE_URL -c "SELECT * FROM products LIMIT 10;"
```

## 🔄 Schedule Regular Crawls

Run the scheduler for continuous updates:
```bash
npm run scheduler
```

Or set up a cron job:
```bash
# Run daily at 2 AM
0 2 * * * cd /path/to/moresie-crawler && npm run crawl
```

## 🩺 Health Check

Check if everything is working:
```bash
npx ts-node src/health.ts
```

## 🐛 Troubleshooting

**Database connection error?**
- Verify PostgreSQL is running
- Check your DATABASE_URL in `.env`

**No products found?**
- Check the website is accessible
- Try running with LOG_LEVEL=debug in `.env`

**Browser errors?**
- Run `npx playwright install` again
- Check system dependencies for Playwright

## 📖 More Information

See [README.md](README.md) for complete documentation.
