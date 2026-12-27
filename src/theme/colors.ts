/** Every colour in the app. Components use these names, never colour values. */
export const colors = {
  background: '#F6F8F6',
  surface: '#FFFFFF',
  surfaceTint: '#F3F7F5',
  backdrop: 'rgba(24, 39, 34, 0.42)',
  shadow: '#182722',

  text: '#182722',
  textMuted: '#52606D',
  textSubtle: '#69756F',
  textNeutral: '#52645D',
  textSecondary: '#29443B',
  textCompleted: '#748078',
  textInverse: '#FFFFFF',
  placeholder: '#87948E',

  primary: '#176B5B',
  primarySoft: '#E6F0EB',
  neutralSoft: '#E9EFEB',
  neutralFaint: '#EDF2EF',
  danger: '#B42318',
  dangerSoft: '#FEF3F2',
  warning: '#8A4B08',
  warningSoft: '#FFF2CC',

  divider: '#DDE4E0',
  inputBorder: '#D5DED9',
  controlBorder: '#8A9691',
  controlBorderLight: '#A4B1AA',

  switchOff: '#CBD2D9',
  switchOn: '#8FC5B9',
  switchThumbOff: '#F4F4F5',
} as const;

/** Text colours by meaning, for the `tone` of a Text. */
export const textTones = {
  default: colors.text,
  muted: colors.textMuted,
  subtle: colors.textSubtle,
  neutral: colors.textNeutral,
  secondary: colors.textSecondary,
  primary: colors.primary,
  danger: colors.danger,
  warning: colors.warning,
  inverse: colors.textInverse,
} as const;

export type TextTone = keyof typeof textTones;
