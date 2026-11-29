// Style tokens from docs/design/style-basics.md (task 009; Berry plum colours from task 016, 28 Nov).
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
  brand: '#8A2B5E',
  onBrand: '#FFFFFF',
  brandPressed: '#6E1F4A',
  brandSoft: '#F6E7EF',
  brandSoftPressed: '#ECD0DF',
  background: '#FAF7F9',
  surface: '#FFFFFF',
  surfacePressed: '#F3ECF0',
  text: '#1C1519',
  textSecondary: '#6B5D65',
  border: '#ECDFE6',
  borderStrong: '#8A7A83',
  okay: '#047857',
  onOkay: '#FFFFFF',
  tight: '#FBBF24',
  onTight: '#020617',
  short: '#B91C1C',
  onShort: '#FFFFFF',
  scrim: '#00000080',
};

export const darkColors: ColorTokens = {
  brand: '#F0A6CB',
  onBrand: '#2A0D1D',
  brandPressed: '#F6C6DE',
  brandSoft: '#3A1F2E',
  brandSoftPressed: '#4A2839',
  background: '#141012',
  surface: '#1F191C',
  surfacePressed: '#2A2226',
  text: '#F2E9EE',
  textSecondary: '#B19FA9',
  border: '#33272D',
  borderStrong: '#7D6C75',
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
