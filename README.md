# AI Listing Agent

An intelligent listing management and automation platform with an operator UI and AI-powered backend service.

## Project Structure

This is a monorepo managed with pnpm workspaces:

```
ai-listing-agent/
├── apps/
│   ├── frontend/          # Next.js operator UI
│   └── backend/           # Express backend with AI logic
├── packages/              # Shared packages (future use)
├── docker-compose.yml     # Local service orchestration
├── pnpm-workspace.yaml    # Workspace configuration
└── README.md
```

## Prerequisites

- Node.js >= 20.0.0
- pnpm >= 9.0.0
- Docker & Docker Compose (optional, for local services)

## Quick Start

### 1. Install Dependencies

Install all dependencies with a single command:

```bash
pnpm install
```

This will install dependencies for all workspaces in the monorepo.

### 2. Environment Setup

Copy the example environment files and configure them:

```bash
# Root environment
cp .env.example .env

# Frontend environment
cp apps/frontend/.env.local.example apps/frontend/.env.local

# Backend environment
cp apps/backend/.env.example apps/backend/.env
```

Edit the `.env` files with your actual API keys and credentials:

- **Speech API**: Configure your speech-to-text/text-to-speech service
- **LLM API**: Add your OpenAI or other LLM provider credentials
- **1shop Integration**: Add your 1shop marketplace credentials
- **Cost API**: Configure cost tracking service

### 3. Start Development Servers

#### Start all services in parallel:

```bash
pnpm dev
```

This starts both frontend and backend simultaneously.

#### Or start services individually:

```bash
# Frontend only (runs on http://localhost:3000)
pnpm dev:frontend

# Backend only (runs on http://localhost:4000)
pnpm dev:backend
```

### 4. Using Docker (Optional)

Start all services with Docker Compose:

```bash
# Start all services in background
pnpm docker:up

# View logs
pnpm docker:logs

# Stop all services
pnpm docker:down
```

This will start:

- PostgreSQL database on port 5432
- Redis on port 6379
- Backend API on port 4000
- Frontend UI on port 3000

## Available Scripts

### Root Level Commands

- `pnpm install` - Install all dependencies
- `pnpm dev` - Start all services in development mode
- `pnpm build` - Build all apps
- `pnpm lint` - Lint all packages
- `pnpm lint:fix` - Auto-fix linting issues
- `pnpm format` - Format code with Prettier
- `pnpm format:check` - Check code formatting
- `pnpm test` - Run tests in all packages
- `pnpm typecheck` - Type check all TypeScript code
- `pnpm clean` - Clean all build artifacts and dependencies

### Frontend Commands

```bash
cd apps/frontend
pnpm dev          # Start dev server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm typecheck    # Type check
```

### Backend Commands

```bash
cd apps/backend
pnpm dev          # Start dev server with hot reload
pnpm build        # Build TypeScript
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm test         # Run tests
pnpm test:watch   # Run tests in watch mode
pnpm typecheck    # Type check
```

## API Endpoints

### Frontend (Next.js)

- `http://localhost:3000` - Main application
- `http://localhost:3000/api/health` - Health check endpoint

### Backend (Express)

- `http://localhost:4000/api/health` - Health check endpoint
- `http://localhost:4000/api/ai/generate` - AI content generation
- `http://localhost:4000/api/ai/process` - AI data processing

## Environment Variables

### Application Configuration

| Variable       | Description      | Default            |
| -------------- | ---------------- | ------------------ |
| `NODE_ENV`     | Environment mode | `development`      |
| `APP_NAME`     | Application name | `AI Listing Agent` |
| `APP_PORT`     | Frontend port    | `3000`             |
| `BACKEND_PORT` | Backend port     | `4000`             |

### Speech API Configuration

| Variable            | Description             |
| ------------------- | ----------------------- |
| `SPEECH_API_KEY`    | Speech service API key  |
| `SPEECH_API_URL`    | Speech service endpoint |
| `SPEECH_API_REGION` | Service region          |

### LLM Configuration

| Variable          | Description            | Default                     |
| ----------------- | ---------------------- | --------------------------- |
| `LLM_API_KEY`     | LLM provider API key   | -                           |
| `LLM_API_URL`     | LLM API endpoint       | `https://api.openai.com/v1` |
| `LLM_MODEL`       | Model to use           | `gpt-4`                     |
| `LLM_MAX_TOKENS`  | Max tokens per request | `2000`                      |
| `LLM_TEMPERATURE` | Generation temperature | `0.7`                       |

### 1shop Integration

| Variable              | Description         |
| --------------------- | ------------------- |
| `ONESHOP_API_KEY`     | 1shop API key       |
| `ONESHOP_API_SECRET`  | 1shop API secret    |
| `ONESHOP_API_URL`     | 1shop API endpoint  |
| `ONESHOP_MERCHANT_ID` | Merchant identifier |

### Cost API Configuration

| Variable                | Description            |
| ----------------------- | ---------------------- |
| `COST_API_KEY`          | Cost tracking API key  |
| `COST_API_URL`          | Cost tracking endpoint |
| `COST_TRACKING_ENABLED` | Enable cost tracking   |

### Database & Cache

| Variable       | Description                  | Default                                                          |
| -------------- | ---------------------------- | ---------------------------------------------------------------- |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/ai_listing_agent` |
| `REDIS_URL`    | Redis connection string      | `redis://localhost:6379`                                         |

## Technology Stack

### Frontend

- **Framework**: Next.js 15 with App Router
- **UI**: React 19, TailwindCSS 4
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Language**: TypeScript

### Backend

- **Runtime**: Node.js 20
- **Framework**: Express
- **Language**: TypeScript
- **Testing**: Vitest
- **Logging**: Winston

### Development Tools

- **Package Manager**: pnpm
- **Linting**: ESLint 9 + TypeScript ESLint 8
- **Formatting**: Prettier 3
- **Type Checking**: TypeScript 5

## Development Workflow

### Adding a New Feature

1. Create feature branch
2. Make changes in appropriate workspace
3. Run linting and tests: `pnpm lint && pnpm test`
4. Type check: `pnpm typecheck`
5. Format code: `pnpm format`
6. Commit and push changes

### Code Quality

All code must pass:

- ESLint with zero warnings
- TypeScript type checking
- Prettier formatting
- Unit tests

Run all checks:

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm format:check
```

## CI/CD Pipeline

The project includes automated checks for:

- Linting (ESLint)
- Type checking (TypeScript)
- Testing (Vitest)
- Code formatting (Prettier)

These checks run on every commit and pull request.

## Troubleshooting

### Port Already in Use

If ports 3000 or 4000 are already in use:

```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Find and kill process on port 4000
lsof -ti:4000 | xargs kill -9
```

### Installation Issues

If you encounter installation issues:

```bash
# Clean everything and reinstall
pnpm clean
pnpm install
```

### Docker Issues

If Docker services fail to start:

```bash
# Stop all services
pnpm docker:down

# Remove volumes and restart
docker-compose down -v
pnpm docker:up
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Ensure all tests pass
5. Submit a pull request

## License

MIT

## Support

For issues and questions, please open an issue on the repository.
