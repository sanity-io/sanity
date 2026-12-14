import {type BadgeProps} from '@astryxdesign/core/Badge'

/** The Astryx badge variant of each tone Vision names */
export const BADGE_VARIANTS = {
  default: 'neutral',
  neutral: 'neutral',
  positive: 'success',
  caution: 'warning',
  critical: 'error',
  primary: 'info',
  suggest: 'purple',
} as const satisfies Record<string, NonNullable<BadgeProps['variant']>>
