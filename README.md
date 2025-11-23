# Yueyue Scene Combo System

A full-stack application for generating and managing Yueyue scene combinations with Express + TypeScript + Prisma backend and React frontend. Features dynamic scene generation, localization, and Pixar-style theme.

## Features

### Backend (server/)
- **Express.js API**: RESTful endpoints for options and scene combos
- **Prisma ORM**: PostgreSQL database with typed models
- **Scene Generation**: Deterministic generator for 50-100 unique action scenes
- **Localization**: Full support for English and Chinese text
- **Rich Metadata**: Visual cues, palette hints, and prompt fragments for SORA

### Frontend (src/)
- **Dynamic Action Selector**: Fetches actions from backend API with loading/error states
- **Interactive Preview**: Real-time preview card with richer metadata
- **Responsive Design**: Mobile-first approach with support for all screen sizes
- **Localization**: Full i18n support with Chinese (zh) and English (en) languages
- **Theme**: Pixar/Q-style vibrant color palette and smooth animations

## Database Schema

- **Headwear**: Bow styles with visual cues and palette hints
- **Profession**: Career options with professional attire cues
- **ActionScene**: Action definitions with settings, props, mood, and motion
- **SceneCombo**: Combinations of headwear + profession + action with stories
- **SceneComboStoryBeat**: Narrative beats for each combo

## Tech Stack

### Backend
- **Express.js**: Web framework
- **TypeScript**: Type-safe development
- **Prisma**: Modern database toolkit
- **PostgreSQL**: Database (configurable)

### Frontend
- **React 18**: Modern UI framework
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **Axios**: HTTP client for API calls
- **i18next**: Internationalization
- **CSS Modules**: Scoped styling

## Project Structure

```
├── server/                 # Backend application
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── services/      # Database services
│   │   ├── scripts/       # Seed scripts
│   │   ├── types/         # TypeScript types
│   │   └── index.ts       # Server entry point
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   └── package.json
├── src/                   # Frontend application
│   ├── components/        # React components
│   ├── services/          # API services
│   ├── config/            # Configuration files
│   ├── i18n/              # Localization
│   ├── styles/            # Global styles
│   ├── App.tsx
│   └── main.tsx
├── .env.example           # Environment variables template
└── package.json           # Root package with scripts
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL (or configure for your preferred database)

### Installation

1. **Install root dependencies**:
```bash
npm install
```

2. **Install server dependencies**:
```bash
cd server && npm install && cd ..
```

3. **Set up environment variables**:
```bash
cp .env.example .env
# Edit .env with your database URL and preferred settings
```

4. **Set up the database**:
```bash
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run database migrations
```

5. **Seed the database**:
```bash
npm run seed:all     # Seed base options and scene combos
```

### Development

Start both frontend and backend:

```bash
# Terminal 1: Start backend server
npm run server:dev

# Terminal 2: Start frontend dev server
npm run dev
```

- Backend API: http://localhost:3001
- Frontend app: http://localhost:5173

### Database Management

```bash
npm run db:studio    # Open Prisma Studio
npm run db:push      # Push schema changes to DB
npm run seed:base    # Reseed base options only
npm run seed:scenes  # Regenerate scene combos only
```

### Production Build

```bash
npm run server:build  # Build backend
npm run build         # Build frontend
npm run server:start  # Start production server
```

## API Endpoints

### Options
```
GET /api/options
```
Returns all available headwear, profession, and action scene options with localization.

### Scene Combos
```
GET /api/scene-combos?profession=<id>&headwear=<id>&actionScene=<id>&limit=<number>&offset=<number>
```
Returns filtered scene combos with pagination. All query parameters are optional.

### Health Check
```
GET /health
```
Returns server status and timestamp.

## Usage

The application provides:

1. **Three Selector Panels**: 
   - HeadwearSelector: Multi-select checkboxes (static config for now)
   - ProfessionSelector: Single-select radio buttons (static config for now)  
   - ActionSelector: Single-select radio buttons (dynamic from backend API)

2. **Dynamic Data**: Action selector fetches from backend with:
   - Loading states during API calls
   - Error handling with user feedback
   - Rich metadata tooltips (setting, mood, motion)
   - Localized labels based on current language

3. **Preview Card**: Shows real-time summary of selections
4. **Generate Button**: Triggers character generation (disabled until all fields are filled)

## Scene Generation

The deterministic scene generator creates 50-100 unique combinations by:

- **Curated Templates**: Base action scenes with rich metadata
- **Deterministic Randomization**: Consistent results using seeded random functions
- **Variable Combinations**: Different settings, props, moods, and motions
- **Localized Stories**: Mini-stories in both English and Chinese
- **Pixar-Style Metadata**: Visual cues and palette hints for consistent theming

## Customization

### Adding New Options

Edit `src/config/options.ts` to add new headwear, profession, or action options.

### Changing Theme

Modify colors and styles in `src/styles/theme.ts` to customize the Pixar/Q-style theme.

### Adding Languages

1. Create new JSON file in `src/i18n/locales/` (e.g., `ja.json`)
2. Import in `src/i18n/i18n.ts`
3. Add to resources configuration

## Responsive Design

- **Mobile**: 320px and up
- **Tablet**: 768px and up
- **Desktop**: 1024px and up
- **Large Desktop**: 1280px and up

The layout adapts from two-column (desktop) to single-column (mobile) automatically.

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Accessibility

- Semantic HTML
- ARIA labels on form controls
- Keyboard navigation support
- Color contrast compliance

## Performance

- Lazy loading of components
- CSS Module scoping prevents style conflicts
- Optimized re-renders with React.memo where appropriate
- Smooth transitions and animations

## License

MIT