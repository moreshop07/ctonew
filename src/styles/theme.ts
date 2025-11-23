export const colors = {
  // Primary colors - Pixar/Q style vibrant palette
  primary: '#FF6B9D',
  secondary: '#4ECDC4',
  accent: '#FFE66D',
  
  // Backgrounds
  background: '#F7F8FA',
  surface: '#FFFFFF',
  
  // Text colors
  text: '#2C3E50',
  textLight: '#7F8C8D',
  textInverse: '#FFFFFF',
  
  // Status colors
  success: '#2ECC71',
  warning: '#F39C12',
  error: '#E74C3C',
  
  // Borders and dividers
  border: '#E8E8E8',
  borderLight: '#F0F0F0',
  
  // Shadows
  shadowLight: 'rgba(0, 0, 0, 0.05)',
  shadowMedium: 'rgba(0, 0, 0, 0.1)',
  shadowHeavy: 'rgba(0, 0, 0, 0.2)',
}

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  xxl: '48px',
}

export const borderRadius = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  full: '9999px',
}

export const shadows = {
  sm: `0 1px 2px ${colors.shadowLight}`,
  md: `0 4px 6px ${colors.shadowMedium}`,
  lg: `0 8px 16px ${colors.shadowMedium}`,
  xl: `0 12px 24px ${colors.shadowHeavy}`,
}

export const typography = {
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontFamilyMono: "'Mono', monospace",
  
  h1: {
    fontSize: '32px',
    fontWeight: 700,
    lineHeight: '1.2',
  },
  h2: {
    fontSize: '24px',
    fontWeight: 700,
    lineHeight: '1.3',
  },
  h3: {
    fontSize: '20px',
    fontWeight: 600,
    lineHeight: '1.4',
  },
  body: {
    fontSize: '14px',
    fontWeight: 400,
    lineHeight: '1.5',
  },
  caption: {
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '1.4',
  },
}

export const breakpoints = {
  xs: '320px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  xxl: '1536px',
}

export const transitions = {
  fast: '150ms ease-in-out',
  base: '250ms ease-in-out',
  slow: '350ms ease-in-out',
}