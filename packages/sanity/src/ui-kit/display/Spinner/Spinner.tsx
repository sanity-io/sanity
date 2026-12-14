import {SpinnerIcon} from '@sanity/icons/Spinner'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {type Responsive} from '../../props'
import {type IconSize, type Tone} from '../../typography'
import {Icon} from '../Icon/Icon'
import {spinner} from './Spinner.css'

/** @public */
export interface SpinnerProps extends Omit<ComponentProps<'svg'>, 'ref'> {
  ref?: ComponentProps<'svg'>['ref']
  /** Colors the spinner with the muted color of the nearest Card */
  muted?: boolean
  size?: Responsive<IconSize>
  tone?: Tone
}

/**
 * Indicates that something is loading for an indeterminate amount of time.
 * @public
 */
export function Spinner({className, size = 2, ...props}: SpinnerProps) {
  return (
    <Icon
      // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- ui5's Spinner has this same untranslated default, which call sites override with `aria-label`
      aria-label="Loading..."
      role="status"
      {...props}
      className={clsx(spinner, className)}
      icon={SpinnerIcon}
      size={size}
      data-ui="Spinner"
    />
  )
}
