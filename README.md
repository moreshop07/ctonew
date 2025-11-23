# Character Customization Selector UI

A modern React/TypeScript application for selecting character customization options including headwear, profession, and actions. Features a responsive design, Chinese localization, Pixar/Q-style theme, and a comprehensive voice input interface.

## Features

### Selector UI

- **Controlled Fields**:
  - Headwear Styles (multiple selection) - 5 bow colors/styles
  - Profession Outfits (single selection) - 5 presets (pharmacist, nurse, doctor, lawyer, engineer)
  - Action/Scene Selector (single selection) - 6 options (thinking, presenting, working, celebrating, learning, helping)

- **Interactive Preview**: Real-time preview card that updates as selections change
- **Responsive Design**: Mobile-first approach with support for all screen sizes
- **Localization**: Full i18n support with Chinese (zh) and English (en) languages
- **Config-Driven**: All options sourced from configuration files
- **Theme**: Pixar/Q-style vibrant color palette and smooth animations
- **Reusable Components**: Well-organized, composable React components

### Voice Input UI

- **Voice Recording**: 
  - Web Speech API integration for speech-to-text
  - Real-time transcription with editable output
  - Visual listening indicator
  - Support for both Chrome and Safari browsers
  
- **Manual Text Input**: Fallback option for manual instruction entry

- **Image Upload**:
  - Drag-and-drop or click to upload
  - File type validation (JPG, PNG, WEBP)
  - File size validation (max 5MB)
  - Image preview with metadata display
  
- **Form Validation**:
  - Input validation before submission
  - Error display for validation failures
  - Real-time feedback on form state
  
- **Backend Integration**:
  - Submit voice/text instructions with optional image
  - Display parsed command response
  - Show cost estimates (tokens and pricing)
  - Display backend suggestions
  
- **Loading & Error States**:
  - Loading indicators during submission
  - Comprehensive error handling
  - User-friendly error messages

## Tech Stack

- **React 18**: Modern UI framework
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **i18next**: Internationalization
- **CSS Modules**: Scoped styling
- **Web Speech API**: Voice recognition
- **vite-plugin-mock**: Mock API for development

## Project Structure

```
src/
├── components/             # React components
│   ├── SelectorUI.tsx     # Character selector component
│   ├── VoiceInputUI.tsx   # Voice & text input component (NEW)
│   ├── HeadwearSelector.tsx
│   ├── ProfessionSelector.tsx
│   ├── ActionSelector.tsx
│   ├── PreviewCard.tsx
│   ├── Button.tsx
│   ├── Checkbox.tsx
│   ├── RadioButton.tsx
│   └── *.module.css       # Component styles
├── config/                # Configuration files
│   └── options.ts         # Options configuration
├── i18n/                  # Localization
│   ├── i18n.ts
│   └── locales/
│       ├── zh.json        # Chinese translations
│       └── en.json        # English translations
├── types/                 # TypeScript type definitions (NEW)
│   └── speech-recognition.d.ts  # Web Speech API types
├── styles/                # Global styles
│   ├── theme.ts           # Theme configuration
│   └── global.css         # Global CSS
├── App.tsx
└── main.tsx
mock/                      # Mock API endpoints (NEW)
└── api.ts                 # Voice command API mock
```

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will start on http://localhost:5173

### Build

```bash
npm run build
```

### Preview

```bash
npm run preview
```

## Usage

### Selector UI

The main `SelectorUI` component manages the state for all three selectors and provides:

1. **Three Selector Panels**: Each manages its own state
   - HeadwearSelector: Multi-select checkboxes
   - ProfessionSelector: Single-select radio buttons
   - ActionSelector: Single-select radio buttons (disabled until profession is selected)

2. **Preview Card**: Shows real-time summary of selections
3. **Generate Button**: Triggers character generation (disabled until all fields are filled)

### Voice Input UI

The `VoiceInputUI` component provides a conversational interface for AI commands:

1. **Speech Recording**:
   - Click "Start Recording" to begin voice capture
   - Speech is transcribed in real-time using Web Speech API
   - Click "Stop Recording" to end capture
   - Transcript appears in an editable text area

2. **Manual Text Entry**: 
   - Use the manual text input field as a fallback
   - Automatically disabled when using voice input

3. **Image Upload**:
   - Click the upload area or drag and drop an image
   - Supported formats: JPG, PNG, WEBP (max 5MB)
   - Preview shows the uploaded image with metadata
   - Click "Remove Image" to delete

4. **Submit**:
   - Submit button validates input (requires text or speech)
   - Loading state shown during processing
   - Backend response displays:
     - Parsed command
     - Cost estimate (tokens and pricing)
     - AI suggestions

### Switching Between UIs

Use the navigation buttons in the top-right corner to switch between:
- **Voice Input**: Voice and text command interface
- **Selector**: Character customization interface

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

- Chrome/Edge (latest) - Full Web Speech API support
- Firefox (latest) - Manual text input fallback
- Safari (latest) - Full Web Speech API support
- Mobile browsers - Limited Web Speech API support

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

## API Endpoints

### Voice Command API

**Endpoint**: `POST /api/voice-command`

**Request**:
- Content-Type: `multipart/form-data`
- Fields:
  - `instruction` (string, required): Voice or text instruction
  - `image` (file, optional): Image file (JPG, PNG, WEBP, max 5MB)
  - `imageMetadata` (JSON string, optional): Image metadata

**Response**:
```json
{
  "parsedCommand": "string",
  "costEstimate": {
    "tokens": 123,
    "estimatedCost": "$0.0024"
  },
  "suggestions": [
    "suggestion 1",
    "suggestion 2"
  ]
}
```

**Note**: Currently uses a mock API via `vite-plugin-mock`. Replace with real backend endpoint for production.

## License

MIT