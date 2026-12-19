import { Category, Priority } from '@/types/task';

export const Palette = {
  // 45% Vanilla Cream
  vanillaCream: '#FFF8EB',
  vanillaCard: '#FFFDF7',
  vanillaElevated: '#F7EEDB',
  ink: '#261820',
  mutedPlum: '#6E5663',

  // 45% Hot Pink
  hotPink: '#E83E8C',
  hotPinkSoft: '#FCDCEB',
  hotPinkMid: '#F9CBE0',
  hotPinkBorder: '#F2B5D1',

  // 10% Emerald Green
  emerald: '#0F8B5F',
  emeraldSoft: '#DFF2EA',
  emeraldMuted: '#5FB895',

  // Dark Mode (Deep Plum & Hot Pink + Emerald)
  darkBg: '#1B1116',
  darkSurface: '#261820',
  darkElevated: '#3A1F2D',
  darkBorder: '#4F2B3D',
  darkPink: '#FF5CA6',
  darkPinkSoft: '#422031',
  darkEmerald: '#1FA876',
  darkText: '#FFF8EB',
  darkTextMuted: '#DEC2CE',

  // Semantic accents
  highPriority: '#E83E8C',
  highPriorityBgLight: '#FCDCEB',
  highPriorityBgDark: '#422031',

  mediumPriority: '#C9841E',
  mediumPriorityBgLight: '#FDF0DA',
  mediumPriorityBgDark: '#3A2B17',

  lowPriority: '#0F8B5F',
  lowPriorityBgLight: '#DFF2EA',
  lowPriorityBgDark: '#19362B',

  danger: '#D63B5A',
  success: '#0F8B5F',
} as const;

export interface ThemeColors {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceElevated: string;
  softSage: string;
  mutedGreen: string;
  deepSage: string;
  accentPink: string;
  accentPinkBg: string;
  text: string;
  textMuted: string;
  border: string;
  tabBar: string;
  danger: string;
  success: string;
  priority: Record<Priority, { color: string; bg: string }>;
  categoryColors: Record<Category, string>;
}

export const LightThemeColors: ThemeColors = {
  isDark: false,
  background: Palette.vanillaCream,
  surface: Palette.vanillaCard,
  surfaceElevated: Palette.hotPinkSoft,
  softSage: Palette.hotPinkSoft,
  mutedGreen: Palette.emeraldMuted,
  deepSage: Palette.emerald,
  accentPink: Palette.hotPink,
  accentPinkBg: Palette.hotPinkMid,
  text: Palette.ink,
  textMuted: Palette.mutedPlum,
  border: Palette.hotPinkBorder,
  tabBar: Palette.vanillaCard,
  danger: Palette.danger,
  success: Palette.emerald,
  priority: {
    high: { color: Palette.highPriority, bg: Palette.highPriorityBgLight },
    medium: { color: Palette.mediumPriority, bg: Palette.mediumPriorityBgLight },
    low: { color: Palette.lowPriority, bg: Palette.lowPriorityBgLight },
  },
  categoryColors: {
    Work: Palette.emerald,
    Personal: Palette.hotPink,
    Health: '#1AA172',
    Study: '#C9841E',
    Errands: '#D94E8F',
  },
};

export const DarkThemeColors: ThemeColors = {
  isDark: true,
  background: Palette.darkBg,
  surface: Palette.darkSurface,
  surfaceElevated: Palette.darkElevated,
  softSage: Palette.darkPinkSoft,
  mutedGreen: Palette.emeraldMuted,
  deepSage: Palette.darkEmerald,
  accentPink: Palette.darkPink,
  accentPinkBg: Palette.darkPinkSoft,
  text: Palette.darkText,
  textMuted: Palette.darkTextMuted,
  border: Palette.darkBorder,
  tabBar: Palette.darkSurface,
  danger: '#FF6B88',
  success: Palette.darkEmerald,
  priority: {
    high: { color: Palette.darkPink, bg: Palette.highPriorityBgDark },
    medium: { color: '#E3A442', bg: Palette.mediumPriorityBgDark },
    low: { color: Palette.darkEmerald, bg: Palette.lowPriorityBgDark },
  },
  categoryColors: {
    Work: Palette.darkEmerald,
    Personal: Palette.darkPink,
    Health: '#3DC492',
    Study: '#E3A442',
    Errands: '#FF7EB6',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 28,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 18,
  pill: 999,
} as const;

export const Fonts = {
  displaySemiBold: 'PlayfairDisplay_600SemiBold',
  displayBold: 'PlayfairDisplay_700Bold',
  sansRegular: 'PlusJakartaSans_400Regular',
  sansMedium: 'PlusJakartaSans_500Medium',
  sansSemiBold: 'PlusJakartaSans_600SemiBold',
  sansBold: 'PlusJakartaSans_700Bold',
} as const;

export const CardShadow = {} as const;
