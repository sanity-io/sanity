import {SpinnerIcon} from '@sanity/icons/Spinner'
import {clsx} from 'clsx'
import {type ComponentProps, use} from 'react'
import {LocaleContext} from 'sanity/_singletons'

import {studioLocaleNamespace} from '../../../core/i18n/localeNamespaces'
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

const DEFAULT_LABEL = 'Loading...'

/**
 * Indicates that something is loading for an indeterminate amount of time. It is a `status` with an
 * accessible name, unless it is `aria-hidden`: then it is decoration, for a parent that already
 * announces the loading state (a loading `Button` has `aria-busy`).
 * @public
 */
export function Spinner({className, size = 2, ...props}: SpinnerProps) {
  // Not `useTranslation()`: a spinner is what the locale providers show while the studio strings
  // load (`LoadingBlock`), so it must not suspend on them itself
  const i18next = use(LocaleContext)?.__internal.i18next
  const label = i18next
    ? i18next.t('ui-kit.spinner.aria-label', {
        defaultValue: DEFAULT_LABEL,
        ns: studioLocaleNamespace,
      })
    : DEFAULT_LABEL

  const decorative = props['aria-hidden'] === true || props['aria-hidden'] === 'true'

  return (
    <Icon
      aria-label={decorative ? undefined : label}
      role={decorative ? undefined : 'status'}
      {...props}
      className={clsx(spinner, className)}
      icon={SpinnerIcon}
      size={size}
      data-ui="Spinner"
    />
  )
}
