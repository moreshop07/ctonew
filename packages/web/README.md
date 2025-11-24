# Web Package

React 18 frontend with Vite bundler and TypeScript.

## 📋 Quick Start

### Installation

```bash
pnpm install
```

### Environment Setup

```bash
cp .env.example .env
```

Then configure your `.env` file:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_NODE_ENV=development
```

### Development

```bash
# Start Vite development server with HMR
pnpm dev
```

The frontend will open automatically at `http://localhost:5173`

### Production Build

```bash
# Build optimized production bundle
pnpm build

# Preview production build locally
pnpm preview
```

## 🏗️ Architecture

### Pages

- **Dashboard** - Main page displaying exchange rates and crawler logs

### Components

- **App** - Main application component
  - Fetches and displays exchange rates
  - Displays recent crawl logs
  - Uses React hooks (useState, useEffect)

### Styling

CSS modules are organized by component for maintainability:
- `App.css` - Main application styles
- `index.css` - Global styles

## 🔌 API Integration

The frontend is configured to proxy API requests during development:

- Development: Requests to `/api/*` are proxied to `http://localhost:3000`
- Production: Update `VITE_API_BASE_URL` to point to your API server

## 📦 Dependencies

- **react** - UI library
- **react-dom** - React DOM rendering

## 🛠️ Development Dependencies

- **vite** - Frontend bundler and dev server
- **@vitejs/plugin-react** - React plugin for Vite
- **typescript** - Type checking
- **eslint** - Code linting
- **prettier** - Code formatting

## 🔨 Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build production bundle
- `pnpm preview` - Preview production build
- `pnpm start` - Start preview server
- `pnpm lint` - Run ESLint
- `pnpm format` - Format code with Prettier
- `pnpm format:check` - Check code formatting
- `pnpm typecheck` - Run TypeScript type checking

## ⚙️ Vite Configuration

See `vite.config.ts` for:
- React plugin configuration
- Development server settings
- API proxy configuration
- Build optimizations
