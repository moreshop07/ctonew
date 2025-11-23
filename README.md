# Web Monorepo

A full-stack monorepo with Node.js/Express API and React/Vite frontend.

## 📦 Structure

```
.
├── packages/
│   ├── api/          # Express backend API
│   └── web/          # React + Vite frontend
├── tsconfig.json     # Shared TypeScript configuration
├── pnpm-workspace.yaml
└── package.json
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- pnpm 8+
- PostgreSQL 12+ (or SQLite for development)

### Installation

```bash
# Install dependencies
pnpm install

# Setup environment
cp packages/api/.env.example packages/api/.env
cp packages/web/.env.example packages/web/.env
```

### Development

```bash
# Start all services in parallel
pnpm dev

# Backend API will be available at http://localhost:3000
# Frontend will be available at http://localhost:5173
```

### Database Setup

```bash
# Create and apply migrations
cd packages/api
pnpm migration:apply

# Or use Prisma Studio to manage data
pnpm migration:studio
```

## 📝 Available Scripts

### Root level (runs across all packages)

- `pnpm dev` - Start all services in development mode
- `pnpm build` - Build all packages
- `pnpm start` - Start all services in production mode
- `pnpm lint` - Run ESLint on all packages
- `pnpm format` - Format code with Prettier
- `pnpm format:check` - Check code formatting without changes
- `pnpm typecheck` - Run TypeScript type checking

### API Package (`packages/api`)

- `pnpm dev` - Start API in watch mode
- `pnpm build` - Build API to dist/
- `pnpm start` - Start built API
- `pnpm lint` - Lint API code
- `pnpm format` - Format API code
- `pnpm typecheck` - Type check API code
- `pnpm migration:create` - Create a new migration
- `pnpm migration:apply` - Apply pending migrations
- `pnpm migration:studio` - Open Prisma Studio

### Web Package (`packages/web`)

- `pnpm dev` - Start Vite dev server with HMR
- `pnpm build` - Build production bundle
- `pnpm preview` - Preview production build
- `pnpm lint` - Lint web code
- `pnpm format` - Format web code
- `pnpm typecheck` - Type check web code

## 🗄️ Database

This project uses Prisma ORM with PostgreSQL.

### Schema

- `ExchangeRate` - Store currency exchange rates (KRW, CNY, etc.)
- `CrawlLog` - Store crawler execution logs

### Environment Variables

```env
# Database connection
DATABASE_URL="postgresql://user:password@localhost:5432/web_monorepo"

# API Configuration
PORT=3000
NODE_ENV=development

# Crawler credentials
CRAWLER_API_KEY="your_key"
CRAWLER_API_SECRET="your_secret"

# Default rates
DEFAULT_KRW_RATE=1300.00
DEFAULT_CNY_RATE=7.50
```

## 🏗️ Architecture

### API

- Express.js server with TypeScript
- Prisma ORM for database access
- RESTful endpoints for rates and logs
- Environment-based configuration

### Web

- React 18 with TypeScript
- Vite for fast development and optimized builds
- Proxy configured to API during development
- Responsive UI for displaying rates and logs

## 📚 Configuration Files

- `tsconfig.json` - Shared TypeScript configuration
- `.eslintrc.json` - ESLint rules per package
- `.prettierrc.json` - Code formatting rules per package
- `prisma/schema.prisma` - Database schema definition

## 🔄 Git Workflow

This repository uses pnpm workspaces for dependency management. Changes to dependencies should be coordinated with `pnpm install`.

## 📝 License

MIT
