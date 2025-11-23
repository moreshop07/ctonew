# Yueyue Scene Combo System

A full-stack application for generating and managing Yueyue scene combinations with Express + TypeScript + Prisma backend and React frontend. Features dynamic scene generation, localization, and Pixar-style theme.

## Features

### Backend (server/)
- **Express.js API**: RESTful endpoints for options, scene combos, and SORA generation
- **Prisma ORM**: PostgreSQL database with typed models including GenerationJob and GeneratedImage
- **SORA Image Pipeline**: Async generation of 8 story beat images per scene combo
- **Background Queue**: In-process queue for concurrent job processing with configurable workers
- **File Storage**: Local filesystem storage for generated images with manifest metadata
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
- **GenerationJob**: Tracks image generation jobs with status (queued, processing, completed, failed)
- **GeneratedImage**: Stores generated images with URLs and metadata (8 per job)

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
│   │   │   ├── options.ts
│   │   │   ├── sceneCombos.ts
│   │   │   └── generations.ts  # NEW: SORA generation endpoints
│   │   ├── services/      # Database services
│   │   │   └── prisma.ts
│   │   ├── sora/          # NEW: SORA client & types
│   │   │   ├── client.ts
│   │   │   └── types.ts
│   │   ├── queue/         # NEW: Background job queue
│   │   │   ├── inProcessQueue.ts
│   │   │   └── types.ts
│   │   ├── storage/       # NEW: File storage helpers
│   │   │   └── localFs.ts
│   │   ├── scripts/       # Seed scripts
│   │   ├── types/         # TypeScript types
│   │   └── index.ts       # Server entry point
│   ├── prisma/
│   │   └── schema.prisma  # Database schema (includes GenerationJob & GeneratedImage models)
│   └── package.json
├── src/                   # Frontend application
│   ├── components/        # React components
│   ├── services/          # API services
│   ├── config/            # Configuration files
│   ├── i18n/              # Localization
│   ├── styles/            # Global styles
│   ├── App.tsx
│   └── main.tsx
├── storage/               # NEW: Generated images directory (git-ignored)
│   └── generated/
│       └── <jobId>/
│           ├── image-*.png
│           └── manifest.json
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

### SORA Image Generation

#### Create Generation Job
```
POST /api/generations
Content-Type: application/json

{
  "sceneComboId": "combo-123",
  "yueyueReferenceUrl": "https://example.com/yueyue.png"
}
```

**Response (201 Created)**:
```json
{
  "id": "job-abc123",
  "sceneComboId": "combo-123",
  "status": "queued",
  "totalPrompts": 8,
  "completedCount": 0,
  "createdAt": "2024-01-01T12:00:00Z",
  "updatedAt": "2024-01-01T12:00:00Z"
}
```

**Status Values**:
- `queued`: Job waiting to be processed
- `processing`: SORA is generating images
- `completed`: All images generated successfully
- `failed`: Generation failed (check `errorMessage`)

#### Poll Generation Status
```
GET /api/generations/:id
```

**Response (200 OK)**:
```json
{
  "id": "job-abc123",
  "sceneComboId": "combo-123",
  "status": "processing",
  "totalPrompts": 8,
  "completedCount": 3,
  "images": [
    {
      "beatNumber": 1,
      "imageUrl": "https://sora.com/video-1.mp4",
      "promptUsed": "Yueyue in a doctor outfit running fast..."
    }
  ],
  "sceneCombo": {
    "titleEn": "Doctor in Action",
    "titleZh": "医生在行动",
    "headwear": "Bow",
    "profession": "Doctor",
    "action": "Running"
  },
  "createdAt": "2024-01-01T12:00:00Z",
  "updatedAt": "2024-01-01T12:00:05Z"
}
```

#### Download Generation Results
```
GET /api/generations/:id/archive
```

Downloads a ZIP file containing:
- `image-1.png` through `image-8.png` - Generated story beat images
- `manifest.json` - Metadata including prompts and scene info

#### List Generation Jobs
```
GET /api/generations?status=completed&limit=50&offset=0
```

**Query Parameters**:
- `status` (optional): Filter by status (queued, processing, completed, failed)
- `limit` (default: 50): Number of results
- `offset` (default: 0): Pagination offset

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

## SORA Image Pipeline

The SORA image generation system creates 8 story beat images for each scene combo:

### Workflow

1. **Frontend**: User selects headwear + profession + action combo
2. **Job Creation**: POST `/api/generations` with scene combo ID
3. **Job Enqueuing**: Background queue processes the job
4. **SORA Generation**: For each story beat:
   - Construct prompt with Yueyue reference traits + scene context
   - Submit to SORA API for video/image generation
   - Poll until completion (default timeout: 10 minutes)
5. **Asset Storage**: Save generated images to `/storage/generated/<jobId>/`
6. **Manifest**: Create JSON manifest with metadata
7. **Download**: User can download all images + manifest as ZIP

### Prompt Construction

The system automatically constructs rich prompts by combining:
- **Yueyue Reference**: Character traits from headwear + profession selections
- **Scene Context**: Story beat content + action scene metadata
- **Visual Style**: Pixar/Q-style animation hints
- **Language**: Based on current UI language setting

Example prompt:
```
Reference Yueyue character with these traits: Bow Doctor.
Scene: Running. The character starts running fast.
Pixar/Q-style animation, vibrant colors, whimsical mood.
```

### Environment Configuration

Set these in your `.env` file:

```bash
# SORA API Credentials
SORA_API_KEY=your_api_key_here
SORA_API_BASE_URL=https://api.soraai.com
SORA_CALLBACK_URL=http://localhost:3001/api/generations/webhook

# Storage Settings
STORAGE_DIR=./storage
STORAGE_TYPE=local

# Queue Settings (optional)
QUEUE_WORKERS=2  # Number of concurrent generation workers
```

### Client-Side Polling

Recommended frontend workflow:

```typescript
// 1. Create generation job
const response = await axios.post('/api/generations', {
  sceneComboId: 'combo-123',
  yueyueReferenceUrl: 'https://example.com/yueyue.png'
})
const jobId = response.data.id

// 2. Poll for completion
const pollInterval = setInterval(async () => {
  const status = await axios.get(`/api/generations/${jobId}`)
  
  if (status.data.status === 'completed') {
    clearInterval(pollInterval)
    // Download archive
    window.location.href = `/api/generations/${jobId}/archive`
  } else if (status.data.status === 'failed') {
    clearInterval(pollInterval)
    console.error('Generation failed:', status.data.errorMessage)
  } else {
    // Still processing
    console.log(`Progress: ${status.data.completedCount}/${status.data.totalPrompts}`)
  }
}, 5000) // Poll every 5 seconds
```

### Storage Structure

Generated assets are organized as follows:

```
storage/
└── generated/
    └── job-abc123/
        ├── image-1.png
        ├── image-2.png
        ├── ...
        ├── image-8.png
        └── manifest.json
```

### Error Handling

If generation fails, the job status becomes `failed` with an error message. Common errors:

- `SORA API timeout`: Generation took longer than expected (>10 minutes)
- `SORA API error`: API error from SORA service
- `Invalid scene combo`: Referenced scene combo doesn't exist
- `Storage error`: Failed to save generated assets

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

## Testing

The project includes comprehensive tests for the SORA generation pipeline:

```bash
npm test  # Run all tests
```

Test coverage includes:

- **Job Creation**: Validates that generation jobs are created with correct initial state
- **Job Processing**: Tests status transitions (queued → processing → completed)
- **Image Storage**: Verifies images and manifests are saved correctly
- **Error Handling**: Tests failure scenarios and error message propagation
- **Job Polling**: Validates status retrieval with proper pagination

Tests use mocked SORA API and storage layer to avoid external dependencies.

## License

MIT