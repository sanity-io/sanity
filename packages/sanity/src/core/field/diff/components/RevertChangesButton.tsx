import {RevertIcon} from '@sanity/icons/Revert'
import {type FocusEvent, type HTMLProps, type MouseEvent, type RefAttributes, useState} from 'react'

import {Button, type ButtonProps} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'

/**
 * The revert button is a bleed button that shows its icon, and turns critical, while it is hovered
 * or focused.
 *
 * @internal
 */
export function RevertChangesButton(
  props: Omit<ButtonProps, 'tooltipProps'> &
    Omit<HTMLProps<HTMLButtonElement>, 'ref'> & {
      changeCount: number
    } & RefAttributes<HTMLButtonElement>,
) {
  const {
    ref,
    selected,
    changeCount,
    disabled,
    onBlur,
    onFocus,
    onMouseEnter,
    onMouseLeave,
    ...rest
  } = props
  const {t} = useTranslation()
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const active = !disabled && (hovered || focused)

  return (
    <Button
      icon={active ? RevertIcon : undefined}
      selected={selected}
      text={t('changes.action.revert-changes-confirm-change', {count: changeCount})}
      mode="bleed"
      ref={ref}
      tone={active ? 'critical' : 'default'}
      tooltipProps={null}
      {...rest}
      disabled={disabled}
      onBlur={(event: FocusEvent<HTMLButtonElement>) => {
        setFocused(false)
        onBlur?.(event)
      }}
      onFocus={(event: FocusEvent<HTMLButtonElement>) => {
        setFocused(true)
        onFocus?.(event)
      }}
      onMouseEnter={(event: MouseEvent<HTMLButtonElement>) => {
        setHovered(true)
        onMouseEnter?.(event)
      }}
      onMouseLeave={(event: MouseEvent<HTMLButtonElement>) => {
        setHovered(false)
        onMouseLeave?.(event)
      }}
    />
  )
}
