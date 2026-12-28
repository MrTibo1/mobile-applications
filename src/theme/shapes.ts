import { colors } from './colors';

/** Corner sizes shared by all components. */
export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

/** The widest the content gets on tablets and computers. */
export const MAX_CONTENT_WIDTH = 760;

/** The soft shadow under cards and panels. */
export const raised = {
  elevation: 2,
  shadowColor: colors.text,
  shadowOpacity: 0.07,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
} as const;
