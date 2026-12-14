import {type StateTone} from '../../../ui-components/_shared/tones'

/** The Astryx `Badge` variant that draws a studio tone. */
export const BADGE_VARIANTS = {
  default: 'neutral',
  neutral: 'neutral',
  primary: 'info',
  suggest: 'purple',
  positive: 'success',
  caution: 'warning',
  critical: 'error',
} as const satisfies Record<StateTone, string>
