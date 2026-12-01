import { Category, Priority } from '@/types/task';

export const Palette = {
  // Midnight & Mint core palette
  midnight: '#101C2C',
  navy: '#1E3548',
  navyElevated: '#264157',
  navyBorder: '#2C4961',
  teal: '#5C9E91',
  tealTint: '#1A383E',
  mint: '#A8D5C6',
  softWhite: '#F0F5EF',

  // Light mode complementary palette
  lightSurface: '#FFFFFF',
  lightElevated: '#E5EFE9',
  lightMintBg: '#D8EEE6',
  lightDeepTeal: '#3B786C',
  lightMutedText: '#496370',
  lightBorder: '#D4E1D9',

  // Semantic accents
  highPriority: '#E57A6B',
  highPriorityBgDark: '#3A232B',
  highPriorityBgLight: '#FBEAE7',

  mediumPriority: '#E0B25C',
  mediumPriorityBgDark: '#362F24',
  mediumPriorityBgLight: '#FAF1DF',

  lowPriority: '#A8D5C6',
  lowPriorityBgDark: '#193638',
  lowPriorityBgLight: '#E1F2EC',

  danger: '#E57368',
  success: '#5C9E91',
} as const;

export interface ThemeColors {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceElevated: string;
  softSage: string;
  mutedGreen: string;
  deepSage: string;
  text: string;
  textMuted: string;
  border: string;
  tabBar: string;
  danger: string;
  success: string;
  priority: Record<Priority, { color: string; bg: string }>;
  categoryColors: Record<Category, string>;
}

export const DarkThemeColors: ThemeColors = {
  isDark: true,
  background: Palette.midnight,
  surface: Palette.navy,
  surfaceElevated: Palette.navyElevated,
  softSage: Palette.tealTint,
  mutedGreen: Palette.mint,
  deepSage: Palette.teal,
  text: Palette.softWhite,
  textMuted: Palette.mint,
  border: Palette.navyBorder,
  tabBar: '#152536',
  danger: Palette.danger,
  success: Palette.teal,
  priority: {
    high: { color: Palette.highPriority, bg: Palette.highPriorityBgDark },
    medium: { color: Palette.mediumPriority, bg: Palette.mediumPriorityBgDark },
    low: { color: Palette.mint, bg: Palette.lowPriorityBgDark },
  },
  categoryColors: {
    Work: '#5C9E91',
    Personal: '#A8D5C6',
    Health: '#6CC4A1',
    Study: '#E0B25C',
    Errands: '#7FB3D5',
  },
};

export const LightThemeColors: ThemeColors = {
  isDark: false,
  background: Palette.softWhite,
  surface: Palette.lightSurface,
  surfaceElevated: Palette.lightElevated,
  softSage: Palette.lightMintBg,
  mutedGreen: Palette.mint,
  deepSage: Palette.lightDeepTeal,
  text: Palette.midnight,
  textMuted: Palette.lightMutedText,
  border: Palette.lightBorder,
  tabBar: Palette.lightSurface,
  danger: '#C94F44',
  success: Palette.lightDeepTeal,
  priority: {
    high: { color: '#C94F44', bg: Palette.highPriorityBgLight },
    medium: { color: '#B68124', bg: Palette.mediumPriorityBgLight },
    low: { color: Palette.lightDeepTeal, bg: Palette.lowPriorityBgLight },
  },
  categoryColors: {
    Work: '#3B786C',
    Personal: '#5C9E91',
    Health: '#49987B',
    Study: '#B68124',
    Errands: '#4A7C9B',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
} as const;

export const Radius = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
} as const;

export const CardShadow = {
  shadowColor: '#070E17',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.2,
  shadowRadius: 14,
  elevation: 4,
} as const;
