import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {type ButtonTone, Card} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentProps, type MouseEvent, useCallback} from 'react'
import {useTranslation} from 'sanity/i18n'

import {ClearPerspectiveIcon} from '../../../../../../core/perspective/navbar/ClearPerspectiveIcon'
import {truncateString} from '../../../../../../core/util/unicodeString'
import {specificity} from '../../../../../../kit/specificity.stylex'
import {Button, type ButtonProps} from '../../../../../../ui-components/button/Button'

/** Large enough that the controls become a pill whatever their height. */
const PILL_RADIUS = 9999

const HAS_SELECTION_CHILD = ':is([data-has-selection] > *, [data-has-selection] > * > *)'

const styles = stylex.create({
  /**
   * Lines the trigger and the clear control up in the pill and clips their hover fill to it. The
   * chip stays as wide as its controls, including when it is not a flex item.
   */
  dropdownButtonCard: {
    overflow: 'hidden',
    width: 'fit-content',
    alignItems: {default: null, [specificity.outrank]: 'center'},
  },
  /**
   * The corners follow the pill. While something is selected the clear control sits beside the
   * trigger, so the trigger's right edge is square. Keyed off the card's `data-has-selection` (a
   * v4 Card sets its own `data-selected`), not `:only-child`: a tooltip on a cut label wraps the
   * trigger, which made it an only child.
   */
  dropdownButtonTrigger: {
    borderTopLeftRadius: {default: null, [specificity.outrank]: PILL_RADIUS},
    borderBottomLeftRadius: {default: null, [specificity.outrank]: PILL_RADIUS},
    borderTopRightRadius: {
      default: null,
      [specificity.outrank]: {default: PILL_RADIUS, [HAS_SELECTION_CHILD]: 0},
    },
    borderBottomRightRadius: {
      default: null,
      [specificity.outrank]: {default: PILL_RADIUS, [HAS_SELECTION_CHILD]: 0},
    },
    zIndex: {default: null, [specificity.outrank]: 1},
  },
  dropdownButtonClear: {
    borderTopLeftRadius: {default: null, [specificity.outrank]: 0},
    borderBottomLeftRadius: {default: null, [specificity.outrank]: 0},
    borderTopRightRadius: {default: null, [specificity.outrank]: PILL_RADIUS},
    borderBottomRightRadius: {default: null, [specificity.outrank]: PILL_RADIUS},
    marginLeft: {default: null, [specificity.outrank]: -1},
    zIndex: {default: null, [specificity.outrank]: {'default': null, ':hover': 2}},
  },
})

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
  tone?: ButtonTone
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

  return (
    <Card
      className={stylex.props(styles.dropdownButtonCard).className}
      data-has-selection={hasSelection ? '' : undefined}
      data-ui="DropdownButton"
      display="flex"
      flex="none"
      radius="full"
    >
      <Button
        {...triggerProps}
        className={clsx(stylex.props(styles.dropdownButtonTrigger).className, className)}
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
            className={stylex.props(styles.dropdownButtonClear).className}
            data-testid="dropdown-button-clear"
            icon={ClearPerspectiveIcon}
            mode="ghost"
            onClick={handleClear}
            onMouseDown={handleClearMouseDown}
            selected
            tone={tone}
            tooltipProps={{content: clearLabel}}
          />
        </>
      ) : null}
    </Card>
  )
}
