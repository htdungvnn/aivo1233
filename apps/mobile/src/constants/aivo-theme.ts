/**
 * Design tokens from the approved AIVO Stitch screens (Dark Orange theme).
 */
export const AivoColors = {
  surface: '#111317',
  surfaceLowest: '#0c0e11',
  surfaceContainerLow: '#1a1c1f',
  surfaceContainerHigh: '#282a2d',
  surfaceContainerHighest: '#333538',
  surfaceVariant: '#333538',
  primary: '#ffb693',
  primaryContainer: '#ff6b00',
  onPrimaryContainer: '#572000',
  onSurface: '#e2e2e6',
  onSurfaceVariant: '#e2bfb0',
  outline: '#a98a7d',
  outlineVariant: '#5a4136',
  error: '#ffb4ab',
} as const;

export const AivoTypography = {
  labelSm: { fontFamily: 'Inter-SemiBold', fontSize: 12, lineHeight: 16, letterSpacing: 0.6 },
  headlineSm: { fontFamily: 'Manrope-ExtraBold', fontSize: 20, lineHeight: 28, letterSpacing: -0.3 },
} as const;
