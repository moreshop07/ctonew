# Character Customization Selector UI

A modern React/TypeScript application for selecting character customization options including headwear, profession, and actions. Features a responsive design, Chinese localization, and Pixar/Q-style theme.

## Features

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

## Tech Stack

- **React 18**: Modern UI framework
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **i18next**: Internationalization
- **CSS Modules**: Scoped styling

## Project Structure

```
src/
├── components/          # React components
│   ├── SelectorUI.tsx  # Main component
│   ├── HeadwearSelector.tsx
│   ├── ProfessionSelector.tsx
│   ├── ActionSelector.tsx
│   ├── PreviewCard.tsx
│   ├── Button.tsx
│   ├── Checkbox.tsx
│   ├── RadioButton.tsx
│   └── *.module.css    # Component styles
├── config/             # Configuration files
│   └── options.ts      # Options configuration
├── i18n/               # Localization
│   ├── i18n.ts
│   └── locales/
│       ├── zh.json     # Chinese translations
│       └── en.json     # English translations
├── styles/             # Global styles
│   ├── theme.ts        # Theme configuration
│   └── global.css      # Global CSS
├── App.tsx
└── main.tsx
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

The main `SelectorUI` component manages the state for all three selectors and provides:

1. **Three Selector Panels**: Each manages its own state
   - HeadwearSelector: Multi-select checkboxes
   - ProfessionSelector: Single-select radio buttons
   - ActionSelector: Single-select radio buttons (disabled until profession is selected)

2. **Preview Card**: Shows real-time summary of selections
3. **Generate Button**: Triggers character generation (disabled until all fields are filled)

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