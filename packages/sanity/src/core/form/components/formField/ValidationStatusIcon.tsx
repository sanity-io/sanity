import {Icon, type IconProps} from '@astryxdesign/core/Icon'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'

import {useTranslation} from '../../../i18n/hooks/useTranslation'

/**
 * The icon sizes of the validation icons, as the v4 icon (and text) size they stand for.
 *
 * @internal
 */
export type ValidationIconSize = 0 | 1 | 2 | 3 | 4

type ValidationIconProps = Omit<IconProps, 'icon' | 'size' | 'color'> & {
  size?: ValidationIconSize
}

const ICON_SIZES = {
  0: 'sm',
  1: 'md',
  2: 'lg',
  3: 'lg',
  4: 'lg',
} as const

function ValidationErrorIcon({size = 2, ...props}: ValidationIconProps) {
  const {t} = useTranslation()
  return (
    <Icon
      icon={ErrorOutlineIcon}
      color="error"
      size={ICON_SIZES[size]}
      data-testid="input-validation-icon-error"
      aria-label={t('form.validation.has-error-aria-label')}
      aria-hidden
      role="presentation"
      {...props}
    />
  )
}

function ValidationWarningIcon({size = 2, ...props}: ValidationIconProps) {
  const {t} = useTranslation()
  return (
    <Icon
      icon={WarningOutlineIcon}
      color="warning"
      size={ICON_SIZES[size]}
      data-testid="input-validation-icon-warning"
      aria-label={t('form.validation.has-warning-aria-label')}
      aria-hidden
      role="presentation"
      {...props}
    />
  )
}

function ValidationInfoIcon({size = 2, ...props}: ValidationIconProps) {
  const {t} = useTranslation()
  return (
    <Icon
      icon={InfoOutlineIcon}
      color="info"
      size={ICON_SIZES[size]}
      data-testid="input-validation-icon-info"
      aria-label={t('form.validation.has-info-aria-label')}
      aria-hidden
      role="presentation"
      {...props}
    />
  )
}

const VALIDATION_ICONS = {
  error: ValidationErrorIcon,
  warning: ValidationWarningIcon,
  info: ValidationInfoIcon,
}

export const StatusIcon = ({
  status,
  ...rest
}: ValidationIconProps & {status: 'error' | 'warning' | 'info'}) => {
  const ValidationIcon = VALIDATION_ICONS[status]
  if (!ValidationIcon) return null

  return <ValidationIcon {...rest} />
}
