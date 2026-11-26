// Style tokens from docs/design/style-basics.md (task 009).
// Values are copied exactly. Change them there first, then here.

export type ColorTokens = {
  brand: string;
  onBrand: string;
  brandPressed: string;
  brandSoft: string;
  brandSoftPressed: string;
  background: string;
  surface: string;
  surfacePressed: string;
  text: string;
  textSecondary: string;
  border: string;
  borderStrong: string;
  okay: string;
  onOkay: string;
  tight: string;
  onTight: string;
  short: string;
  onShort: string;
  scrim: string;
};

// scrim uses 8-digit hex: #00000080 is black at 50%, #00000099 is black at 60%.
export const lightColors: ColorTokens = {
  brand: '#3730A3',
  onBrand: '#FFFFFF',
  brandPressed: '#312E81',
  brandSoft: '#E0E7FF',
  brandSoftPressed: '#C7D2FE',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfacePressed: '#F1F5F9',
  text: '#0F172A',
  textSecondary: '#475569',
  border: '#E2E8F0',
  borderStrong: '#64748B',
  okay: '#047857',
  onOkay: '#FFFFFF',
  tight: '#FBBF24',
  onTight: '#020617',
  short: '#B91C1C',
  onShort: '#FFFFFF',
  scrim: '#00000080',
};

export const darkColors: ColorTokens = {
  brand: '#A5B4FC',
  onBrand: '#1E1B4B',
  brandPressed: '#C7D2FE',
  brandSoft: '#272547',
  brandSoftPressed: '#312E81',
  background: '#121212',
  surface: '#1E1E1E',
  surfacePressed: '#2A2A2A',
  text: '#E2E8F0',
  textSecondary: '#94A3B8',
  border: '#334155',
  borderStrong: '#64748B',
  okay: '#34D399',
  onOkay: '#020617',
  tight: '#FCD34D',
  onTight: '#020617',
  short: '#F87171',
  onShort: '#020617',
  scrim: '#00000099',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  full: 999,
} as const;

export const touchTarget = 48;

// Each weight is its own fontFamily. Android does not pick a static file from fontWeight.
export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export type TypeStyle = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing?: number;
  textTransform?: 'uppercase';
};

export const typeScale = {
  display: { fontFamily: fonts.bold, fontSize: 48, lineHeight: 56 },
  title: { fontFamily: fonts.semiBold, fontSize: 24, lineHeight: 32 },
  heading: { fontFamily: fonts.semiBold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  overline: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
} satisfies Record<string, TypeStyle>;

export type TypeName = keyof typeof typeScale;

// Every Text that shows money uses this.
export const moneyNumbers = { fontVariant: ['tabular-nums' as const] };
