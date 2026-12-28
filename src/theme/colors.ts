/** Every colour in the app: blues, white, and red for errors and deleting. Components use these names, never colour values. */
export const colors = {
  background: '#F3F6FC',
  surface: '#FFFFFF',
  primary: '#2256D9',
  primarySoft: '#E3EBFC',
  text: '#12213F',
  textMuted: '#55637E',
  border: '#D3DDEE',
  danger: '#C0323B',
  dangerSoft: '#FCEBED',
  backdrop: 'rgba(18, 33, 63, 0.5)',
} as const;

/** Text colours by meaning, for the `tone` of a Text. */
export const textTones = {
  default: colors.text,
  muted: colors.textMuted,
  primary: colors.primary,
  danger: colors.danger,
  inverse: colors.surface,
  inverseMuted: colors.primarySoft,
} as const;

export type TextTone = keyof typeof textTones;
