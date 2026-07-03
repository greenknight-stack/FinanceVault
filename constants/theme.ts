// Powered by OnSpace.AI

// ─── Dark Theme ────────────────────────────────────────────────────────────────
export const DarkColors = {
  bg: '#09090F',
  bgCard: '#111118',
  bgElevated: '#16161F',
  bgOverlay: '#1C1C28',
  border: '#22223A',
  borderLight: '#2E2E4A',
  primary: '#6C5CE7',
  primaryLight: '#8B7FFF',
  primaryDim: '#6C5CE720',
  income: '#00C896',
  expense: '#FF4D6A',
  warning: '#FFB800',
  warningDim: '#FFB80020',
  danger: '#FF4D6A',
  dangerDim: '#FF4D6A20',
  incomeDim: '#00C89620',
  textPrimary: '#F0EFFE',
  textSecondary: '#8080A8',
  textMuted: '#505070',
  textInverse: '#09090F',
  white: '#FFFFFF',
  transparent: 'transparent',
};

// ─── Light Theme ───────────────────────────────────────────────────────────────
export const LightColors = {
  bg: '#F2F2F8',
  bgCard: '#FFFFFF',
  bgElevated: '#FAFAFF',
  bgOverlay: '#EBEBF5',
  border: '#DCDCEE',
  borderLight: '#C8C8E0',
  primary: '#6C5CE7',
  primaryLight: '#5549C0',
  primaryDim: '#6C5CE715',
  income: '#00A87A',
  expense: '#E0304D',
  warning: '#D49800',
  warningDim: '#D4980015',
  danger: '#E0304D',
  dangerDim: '#E0304D15',
  incomeDim: '#00A87A15',
  textPrimary: '#18182A',
  textSecondary: '#505078',
  textMuted: '#9090B0',
  textInverse: '#FFFFFF',
  white: '#FFFFFF',
  transparent: 'transparent',
};

// Backward-compat alias: components that haven't migrated yet use this
export const Colors = DarkColors;

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  display: 36,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 999,
};

export const Shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  glow: {
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
};

export const CATEGORY_COLORS = [
  '#6C5CE7', '#00C896', '#FF4D6A', '#FFB800',
  '#0984E3', '#E17055', '#A29BFE', '#55EFC4',
  '#FD79A8', '#FDCB6E', '#74B9FF', '#D63031',
];

export const CATEGORY_ICONS = [
  'restaurant', 'directions-car', 'shopping-bag', 'home',
  'fitness-center', 'local-hospital', 'flight', 'school',
  'movie', 'wifi', 'pets', 'child-care',
  'sports-esports', 'music-note', 'local-gas-station', 'savings',
];
