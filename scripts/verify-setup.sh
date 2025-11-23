#!/bin/bash

# Verification script for Moresie Crawler setup

set -e

echo "========================================="
echo "Moresie Crawler - Setup Verification"
echo "========================================="
echo ""

# Check Node.js
echo "✓ Checking Node.js version..."
node --version || { echo "✗ Node.js not found"; exit 1; }

# Check npm
echo "✓ Checking npm..."
npm --version || { echo "✗ npm not found"; exit 1; }

# Check if dependencies are installed
echo "✓ Checking dependencies..."
if [ ! -d "node_modules" ]; then
  echo "✗ Dependencies not installed. Run: npm install"
  exit 1
fi

# Check TypeScript compilation
echo "✓ Checking TypeScript compilation..."
npm run build > /dev/null 2>&1 || { echo "✗ TypeScript compilation failed"; exit 1; }

# Check if dist folder exists
echo "✓ Checking compiled output..."
if [ ! -d "dist" ]; then
  echo "✗ dist folder not found. Run: npm run build"
  exit 1
fi

# Check environment file
echo "✓ Checking environment configuration..."
if [ ! -f ".env" ]; then
  echo "⚠ .env file not found (optional). Consider copying from .env.example"
else
  echo "  .env file found"
fi

# Check Playwright installation
echo "✓ Checking Playwright installation..."
if [ ! -d "node_modules/playwright" ]; then
  echo "✗ Playwright not installed. Run: npm install"
  exit 1
fi

# Check essential source files
echo "✓ Checking source files..."
FILES=("src/config.ts" "src/logger.ts" "src/database.ts" "src/crawler.ts" "src/cli.ts" "src/index.ts")
for file in "${FILES[@]}"; do
  if [ ! -f "$file" ]; then
    echo "✗ Missing required file: $file"
    exit 1
  fi
done

# Check documentation
echo "✓ Checking documentation..."
DOCS=("README.md" "QUICKSTART.md" "ARCHITECTURE.md")
for doc in "${DOCS[@]}"; do
  if [ ! -f "$doc" ]; then
    echo "⚠ Missing documentation: $doc"
  fi
done

echo ""
echo "========================================="
echo "✓ All checks passed!"
echo "========================================="
echo ""
echo "Next steps:"
echo "1. Configure your .env file (if not done):"
echo "   cp .env.example .env"
echo ""
echo "2. Install Playwright browsers:"
echo "   npx playwright install chromium"
echo ""
echo "3. Setup database:"
echo "   npm run setup-db"
echo ""
echo "4. Run the crawler:"
echo "   npm run crawl"
echo ""
echo "For more information, see QUICKSTART.md"
echo ""
