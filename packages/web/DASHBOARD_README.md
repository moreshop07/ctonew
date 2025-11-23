# Cost Dashboard Frontend

## Overview

This is a React-based cost dashboard that allows users to search for products, calculate costs with exchange rates, and manage currency conversions.

## Features

### 1. Product Search
- Search bar that queries the `/products` endpoint
- Search by product name or ID
- Displays product information including:
  - Product name
  - Product ID
  - Weight in grams
  - KRW price

### 2. Exchange Rate Management
- Inline editor for KRW/TWD and CNY/TWD exchange rates
- Update rates in real-time via the `/exchange-rates` endpoint
- Automatic recalculation when rates are updated

### 3. Product Selection & Quantities
- Add products from search results
- Adjust quantities for each selected product
- Remove products from the calculation
- Visual feedback for selected items

### 4. Cost Calculation
- Calculate total costs via the `/calculate` endpoint
- Display comprehensive results including:
  - Total weight (grams and kilograms)
  - KRW cost for products
  - Shipping cost (4600 KRW per kg)
  - Average cost in TWD (0.16 TWD per unit)
  - Final total in TWD
  - Per-unit cost in TWD

### 5. Responsive Design
- Fully responsive layout
- Mobile-friendly interface
- Breakpoints at 1024px, 768px, and 480px
- Grid layout that adapts to screen size

## Usage

### Starting the Application

```bash
# From the root directory
pnpm dev

# Or from the web package directory
cd packages/web
pnpm dev
```

The frontend will be available at http://localhost:5173

### Prerequisites

- The API backend must be running at http://localhost:3000
- Database must be seeded with products and exchange rates

### Workflow

1. **Search for Products**: Enter a product name or ID in the search bar
2. **Add Products**: Click on search results to add them to the calculation
3. **Set Quantities**: Adjust the quantity for each product
4. **Update Exchange Rates** (optional): Modify KRW/TWD or CNY/TWD rates
5. **Calculate**: Click "Calculate Total Cost" to see results
6. **View Results**: Review the breakdown of costs in the results table

## API Endpoints Used

- `GET /products?query={searchTerm}` - Search for products
- `GET /api/rates` - Fetch current exchange rates
- `POST /exchange-rates` - Update exchange rates
- `POST /calculate` - Calculate total costs

## Components

The dashboard is built as a single-page application with the following sections:

- **Header**: Title and description
- **Search Section**: Product search functionality
- **Exchange Rate Section**: Rate editor
- **Selected Products Section**: List of products with quantities
- **Results Section**: Cost calculation breakdown

## Styling

- Uses CSS Grid for responsive layout
- Color scheme based on Bootstrap blue (#007bff)
- Hover effects and transitions for better UX
- Mobile-first responsive design

## Non-Authenticated Access

The dashboard requires no authentication and is accessible to all users, making it suitable for 2-3 team members to use collaboratively.
