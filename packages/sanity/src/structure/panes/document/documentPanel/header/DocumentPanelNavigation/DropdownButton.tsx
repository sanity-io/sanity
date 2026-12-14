import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentProps, type MouseEvent, useCallback} from 'react'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../../../../core/astryx'
import {truncateString} from '../../../../../../core/util/unicodeString'
import {Button, type ButtonProps} from '../../../../../../ui-components/button/Button'

/** Large enough that the controls become a pill whatever their height. */
const PILL_RADIUS = '9999px'

const styles = stylex.create({
  // Lines the trigger and the clear control up in the pill and clips their hover fill to it. The
  // chip stays as wide as its controls, including when it is not a flex item.
  card: {
    alignItems: 'center',
    borderRadius: PILL_RADIUS,
    display: 'flex',
    flex: 'none',
    overflow: 'hidden',
    width: 'fit-content',
  },
  trigger: {
    borderRadius: PILL_RADIUS,
    zIndex: 1,
  },
  // While something is selected the clear control sits beside the trigger, so the trigger's right
  // edge is square.
  triggerWithClear: {
    borderBottomRightRadius: 0,
    borderTopRightRadius: 0,
  },
  clear: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: PILL_RADIUS,
    borderTopLeftRadius: 0,
    borderTopRightRadius: PILL_RADIUS,
    marginLeft: -1,
    zIndex: {
      'default': null,
      ':hover': 2,
    },
  },
  // The navbar perspective chips draw their × at this scale; the header pills match them
  clearIcon: {
    transform: 'scale(0.65)',
  },
})

function ClearIcon() {
  return <CloseIcon {...stylex.props(styles.clearIcon)} />
}

/**
 * The longest label a pill shows, in characters, the same limit as the navbar perspective chips. A
 * longer one is cut with an ellipsis and shown in full in a tooltip.
 */
const LABEL_CHARACTER_LIMIT = 32

/** @internal */
export type DropdownButtonProps = Omit<
  ComponentProps<typeof Button>,
  'icon' | 'iconRight' | 'mode' | 'text' | 'tone' | 'tooltipProps'
> & {
  /** Label of the trigger. */
  text: string
  /** Icon rendered before the label. */
  icon: ButtonProps['icon']
  /**
   * Tone of the pill while something other than the default option is selected. Both halves then
   * take the tone's selected colours, the same fill, text and icon colours as a selected version
   * chip (Published, Draft), so every selected pill in the header follows one rule.
   */
  tone?: ButtonProps['tone']
  /**
   * Clears the selection. When set, the pill is in its selected state and the remove control
   * shows beside the trigger.
   */
  onClear?: () => void
}

/**
 * Pill trigger for the document panel navigation menus: a label with a caret, and a remove
 * control once something other than the default option is selected. Pass it as a `MenuButton`
 * `button`; the remaining props and `ref` go to the trigger.
 *
 * @internal
 */
export function DropdownButton(props: DropdownButtonProps) {
  const {className, icon, onClear, ref, text, tone = 'default', ...triggerProps} = props
  const {t} = useTranslation()
  const clearLabel = t('perspective.action.clear')
  const hasSelection = onClear !== undefined
  const label = truncateString(text, LABEL_CHARACTER_LIMIT)
  const isCut = label !== text

  const handleClearMouseDown = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
  }, [])

  const handleClear = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation()
      onClear?.()
    },
    [onClear],
  )

  const triggerClassName = stylex.props(
    styles.trigger,
    hasSelection && styles.triggerWithClear,
  ).className

  return (
    <StudioCard
      data-has-selection={hasSelection ? '' : undefined}
      data-ui="DropdownButton"
      xstyle={styles.card}
    >
      <Button
        {...triggerProps}
        className={clsx(triggerClassName, className)}
        // The v4 button does not expose its tone; this keeps it readable in tests and devtools
        data-tone={hasSelection ? tone : 'default'}
        icon={icon}
        iconRight={ChevronDownIcon}
        mode="ghost"
        aria-label={isCut ? text : triggerProps['aria-label']}
        ref={ref}
        selected={hasSelection}
        text={label}
        // Always wrapped, so a title that becomes cut (or stops being cut) does not remount the
        // trigger and drop its focus; the tooltip is only switched off
        tooltipProps={{content: text, disabled: !isCut, placement: 'bottom', portal: true}}
        tone={hasSelection ? tone : 'default'}
      />
      {hasSelection ? (
        <>
          <Button
            aria-label={clearLabel}
            className={stylex.props(styles.clear).className}
            data-testid="dropdown-button-clear"
            icon={ClearIcon}
            mode="ghost"
            onClick={handleClear}
            onMouseDown={handleClearMouseDown}
            selected
            tone={tone}
            tooltipProps={{content: clearLabel}}
          />
        </>
      ) : null}
    </StudioCard>
  )
}
