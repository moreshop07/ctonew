# Web Monorepo Setup Guide

## 🎯 Overview

This is a full-stack monorepo with:
- **Backend**: Express.js API with Prisma ORM
- **Frontend**: React + Vite SPA
- **Package Manager**: pnpm workspaces
- **Language**: TypeScript
- **Database**: PostgreSQL (or SQLite for dev)

## 📦 Prerequisites

- Node.js 18+ (https://nodejs.org/)
- pnpm 8+ (`npm install -g pnpm@8`)
- PostgreSQL 12+ (or use SQLite for local development)

## 🚀 Initial Setup

### 1. Install Dependencies

```bash
pnpm install
```

This will install dependencies for all workspace packages.

### 2. Configure Environment Variables

#### Backend (API)

```bash
cp packages/api/.env.example packages/api/.env
```

Edit `packages/api/.env`:

```env
# PostgreSQL connection
DATABASE_URL="postgresql://user:password@localhost:5432/web_monorepo"

# API settings
PORT=3000
NODE_ENV=development

# Crawler configuration
CRAWLER_API_KEY="your_key"
CRAWLER_API_SECRET="your_secret"

# Exchange rate defaults
DEFAULT_KRW_RATE=1300.00
DEFAULT_CNY_RATE=7.50
```

For local development with SQLite:
```env
DATABASE_URL="file:./prisma/dev.db"
```

#### Frontend (Web)

```bash
cp packages/web/.env.example packages/web/.env
```

Edit `packages/web/.env`:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_NODE_ENV=development
```

### 3. Set Up Database

#### Option A: PostgreSQL (Production-like)

```bash
# Install PostgreSQL locally or use a service
# Create a new database
createdb web_monorepo

# Navigate to API package
cd packages/api

# Apply migrations
pnpm migration:apply
```

#### Option B: SQLite (Quick local setup)

Update `DATABASE_URL` in `packages/api/.env`:
```env
DATABASE_URL="file:./prisma/dev.db"
```

Then apply migrations:
```bash
cd packages/api
pnpm migration:apply
```

## 🎮 Development

### Start All Services

```bash
pnpm dev
```

This starts in parallel:
- **Backend API**: http://localhost:3000
- **Frontend**: http://localhost:5173

### Start Individual Services

```bash
# Backend only
cd packages/api && pnpm dev

# Frontend only
cd packages/web && pnpm dev
```

## 🏗️ Project Structure

```
web-monorepo/
├── packages/
│   ├── api/                    # Express backend
│   │   ├── src/
│   │   │   └── index.ts       # Main server file
│   │   ├── prisma/
│   │   │   ├── schema.prisma  # Database schema
│   │   │   └── migrations/    # Migration files
│   │   ├── .env.example
│   │   └── package.json
│   │
│   └── web/                    # React frontend
│       ├── src/
│       │   ├── main.tsx       # Entry point
│       │   ├── App.tsx        # Main component
│       │   └── styles/        # Component styles
│       ├── index.html
│       ├── vite.config.ts
│       ├── .env.example
│       └── package.json
│
├── tsconfig.json              # Shared TypeScript config
├── pnpm-workspace.yaml        # Workspace configuration
├── .prettierrc.json           # Code formatting rules
├── .eslintrc.json             # Linting rules
├── .gitignore
├── README.md
└── SETUP.md                   # This file
```

## 🔨 Common Tasks

### Adding Dependencies

```bash
# Add to backend
cd packages/api && pnpm add <package>

# Add to frontend
cd packages/web && pnpm add <package>

# Add to root (dev dependencies shared across workspace)
pnpm add -w -D <package>
```

### Code Formatting

```bash
# Format all code
pnpm format

# Check formatting
pnpm format:check
```

### Linting

```bash
# Lint all packages
pnpm lint

# Lint specific package
cd packages/api && pnpm lint
```

### Type Checking

```bash
# Check types across all packages
pnpm typecheck
```

### Building

```bash
# Build all packages
pnpm build

# Build specific package
cd packages/api && pnpm build
```

## 📊 Database Management

### Prisma Studio (GUI)

```bash
cd packages/api
pnpm migration:studio
```

Opens interactive database explorer at http://localhost:5555

### Creating Migrations

After modifying `prisma/schema.prisma`:

```bash
cd packages/api
pnpm migration:create
# Follow prompts to name and review the migration
```

### Applying Migrations

```bash
cd packages/api
pnpm migration:apply
```

### Viewing Migration Status

```bash
cd packages/api
npx prisma migrate status
```

## 🐛 Troubleshooting

### Dependencies not installing

```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Database connection errors

1. Check `DATABASE_URL` in `packages/api/.env`
2. For PostgreSQL: ensure database exists and credentials are correct
3. For SQLite: ensure path is writable

### Port already in use

Change ports in:
- API: `PORT` env variable in `packages/api/.env`
- Web: Update `server.port` in `packages/web/vite.config.ts`

### TypeScript errors

```bash
# Clear TypeScript cache
cd packages/api && pnpm typecheck
cd packages/web && pnpm typecheck
```

## 📚 Useful Resources

- [Express Documentation](https://expressjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [pnpm Documentation](https://pnpm.io/)

## 🤝 Contributing

1. Create a feature branch from `main`
2. Run `pnpm install` after any dependency changes
3. Run `pnpm format` before committing
4. Run `pnpm lint` and `pnpm typecheck` to verify code quality
5. Test your changes locally with `pnpm dev`
6. Submit pull request with clear description

## 📝 License

MIT
