# API Package

Express.js backend API with Prisma ORM for database management.

## 📋 Quick Start

### Installation

```bash
pnpm install
```

### Environment Setup

```bash
cp .env.example .env
```

Then configure your `.env` file with your database URL and API settings:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/web_monorepo"
PORT=3000
NODE_ENV=development
CRAWLER_API_KEY="your_key"
CRAWLER_API_SECRET="your_secret"
DEFAULT_KRW_RATE=1300.00
DEFAULT_CNY_RATE=7.50
```

### Development

```bash
# Start development server with hot reload
pnpm dev
```

The API will be available at `http://localhost:3000`

## 🗄️ Database Management

### Schema

The database schema is defined in `prisma/schema.prisma`:

- **ExchangeRate** - Store currency exchange rates
- **CrawlLog** - Store crawler execution logs

### Migrations

Prisma uses SQL migration files located in `prisma/migrations/`.

```bash
# Create a new migration after schema changes
pnpm migration:create

# Apply pending migrations
pnpm migration:apply

# Open Prisma Studio (GUI for database)
pnpm migration:studio
```

### Development Database

For local development, you can use PostgreSQL or SQLite:

**PostgreSQL (Recommended for production):**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/web_monorepo"
```

**SQLite (Lightweight for development):**
```env
DATABASE_URL="file:./dev.db"
```

## 📡 API Endpoints

### Health Check
```
GET /health
```

### Exchange Rates
```
GET /api/rates
GET /api/rates/:currency
```

### Crawl Logs
```
GET /api/logs
```

## 🔨 Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Compile TypeScript to JavaScript
- `pnpm start` - Run compiled JavaScript
- `pnpm lint` - Run ESLint
- `pnpm format` - Format code with Prettier
- `pnpm format:check` - Check code formatting
- `pnpm typecheck` - Run TypeScript type checking
- `pnpm migration:create` - Create new migration
- `pnpm migration:apply` - Apply migrations
- `pnpm migration:studio` - Open Prisma Studio

## 📦 Dependencies

- **express** - Web framework
- **@prisma/client** - ORM client
- **dotenv** - Environment variable loading

## 🛠️ Development Dependencies

- **tsx** - TypeScript execution and watch mode
- **prisma** - ORM CLI and schema management
- **typescript** - Type checking
- **eslint** - Code linting
- **prettier** - Code formatting
