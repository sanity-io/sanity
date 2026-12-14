import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
// oxlint-disable-next-line no-restricted-imports -- the label is an animated node; the studio Button types `text` as a string
import {Button as UIButton, Card, type ButtonProps as UIButtonProps} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {type MouseEvent, useCallback} from 'react'
import {Text, VStack} from 'ui5'

import {specificity} from '../../../kit/specificity.stylex'
import {Button} from '../../../ui-components/button/Button'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {truncateString} from '../../util/unicodeString'
import {AnimatedTextWidth} from './AnimatedTextWidth'
import {ClearPerspectiveIcon} from './ClearPerspectiveIcon'

/** `@sanity/ui` `radius="full"`. Large enough that the 31px controls become a pill. */
const PILL_RADIUS = 9999

/**
 * The height of the controls in the pill. With the border the chip is 33px tall, as tall as the
 * classic releases pill.
 */
const PILL_HEIGHT = 31

const styles = stylex.create({
  /**
   * Centers the trigger and the clear control in the pill, and clips their hover fill to it. The
   * clip also cuts off a square focus ring at the corners, so each control rounds the corners
   * that meet the pill.
   */
  card: {
    overflow: 'hidden',
    // A block-level card stretches to its parent. The chip should stay as wide
    // as the trigger, including when it is not a flex item.
    width: 'fit-content',
    alignItems: {default: null, [specificity.outrank]: 'center'},
  },
  /**
   * In the navbar row, whose buttons are 25px tall. Like the classic releases pill, the 33px chip
   * overhangs them by 4px above and below, into the navbar's padding, so it does not make the
   * navbar taller. It wins over the card's own margin.
   */
  cardInline: {
    marginTop: {default: null, [specificity.outrank]: -4},
    marginBottom: {default: null, [specificity.outrank]: -4},
  },
  /**
   * `fullWidth`: the chip fills its parent instead of fitting the trigger. The nav drawer stacks
   * these chips, so they keep their full height there instead of overhanging their neighbours.
   */
  cardFullWidth: {
    width: '100%',
  },
  /** Hairline between the trigger and the clear control. */
  divider: {
    width: 1,
    height: PILL_HEIGHT,
    alignSelf: 'stretch',
    backgroundColor: 'var(--card-border-color)',
  },
  /**
   * Clear control. The button root ships `padding: 0`, and the padding prop is applied to the
   * inner span, so these win on both.
   */
  clear: {
    height: {default: null, [specificity.outrank]: PILL_HEIGHT},
    paddingTop: {default: null, [specificity.outrank]: 0},
    paddingBottom: {default: null, [specificity.outrank]: 0},
    paddingLeft: {default: null, [specificity.outrank]: 2},
    paddingRight: {default: null, [specificity.outrank]: 2},
    borderTopRightRadius: {default: null, [specificity.outrank]: PILL_RADIUS},
    borderBottomRightRadius: {default: null, [specificity.outrank]: PILL_RADIUS},
    borderTopLeftRadius: {default: null, [specificity.outrank]: 0},
    borderBottomLeftRadius: {default: null, [specificity.outrank]: 0},
  },
  /**
   * Trigger. The button root ships `padding: 0` and `radius={0}`; these win over both. The left
   * corners follow the pill. The right corners do too when this is the only control: a clear
   * button beside it keeps that edge square.
   */
  trigger: {
    height: {default: null, [specificity.outrank]: PILL_HEIGHT},
    paddingLeft: {default: null, [specificity.outrank]: 6},
    paddingRight: {default: null, [specificity.outrank]: 4},
    borderTopLeftRadius: {default: null, [specificity.outrank]: PILL_RADIUS},
    borderBottomLeftRadius: {default: null, [specificity.outrank]: PILL_RADIUS},
    borderTopRightRadius: {'default': null, ':only-child': PILL_RADIUS},
    borderBottomRightRadius: {'default': null, ':only-child': PILL_RADIUS},
  },
  /**
   * `fullWidth`: the trigger takes the width the clear control leaves. The label's box inside the
   * button (between the icon and the caret) is not reachable from here, so a long label is cut by
   * the chip's `overflow: hidden` rather than by an ellipsis.
   */
  triggerFullWidth: {
    flexGrow: {default: null, [specificity.outrank]: 1},
    flexShrink: {default: null, [specificity.outrank]: 1},
    flexBasis: {default: null, [specificity.outrank]: '0%'},
    minWidth: {default: null, [specificity.outrank]: 0},
  },
})

/**
 * The longest label the chip shows, in characters. A longer one is cut with an ellipsis, so a long
 * release or variant name does not push the navbar's other controls aside; the tooltip shows it in
 * full.
 */
const LABEL_CHARACTER_LIMIT = 32

/** Same cap as `ReleaseTitle`, so a long release name wraps in the tooltip. */
const FULL_TEXT_TOOLTIP_MAX_WIDTH = '300px'

type GlobalPerspectiveButtonProps = {
  /**
   * Label shown in the chip, cut at `LABEL_CHARACTER_LIMIT`. Its width animates when the label
   * changes.
   */
  text: string
  /**
   * Uncut label, when `text` is already cut. Release titles are truncated to a character limit;
   * this keeps the rest. The trigger shows the uncut label in a tooltip when the chip cuts it.
   */
  fullText?: string
  /**
   * Names the picker ("Variant", "Perspective"). The trigger's tooltip shows it as a muted label
   * above the uncut current value, so the tooltip reads as what the picker is and what it is set
   * to, whether or not the chip cuts the value.
   */
  pickerLabel?: string
  /** Icon rendered before the label. */
  icon: UIButtonProps['icon']
  /**
   * Clears a non-default perspective. When omitted, the chip is the default
   * selection and the remove control stays hidden.
   */
  handleClearPerspective?: () => void
  /**
   * Stretches the chip to its parent's width, with the caret at the far edge. The label then
   * truncates with an ellipsis instead of animating its width, which would hold it at its full
   * measured width and clip it.
   */
  fullWidth?: boolean
} & Omit<UIButtonProps, 'children' | 'icon' | 'iconRight' | 'mode' | 'text' | 'width'>

/**
 * Shared chip for the global perspective pickers (releases and variants).
 * A pill trigger with a caret; a clear control sits beside it once a
 * non-default perspective is selected.
 *
 * @internal
 */
export function GlobalPerspectiveButton(props: GlobalPerspectiveButtonProps) {
  const {
    text,
    fullText,
    fullWidth,
    icon,
    handleClearPerspective,
    pickerLabel,
    ref,
    ...buttonProps
  } = props
  const {t} = useTranslation()
  const clearLabel = t('perspective.action.clear')
  const uncutText = fullText ?? text
  // The full-width chip has room to show what fits, and cuts the rest with an ellipsis
  const label = fullWidth ? text : truncateString(uncutText, LABEL_CHARACTER_LIMIT)
  const showFullText = uncutText !== label
  // `MenuButton` forwards `aria-expanded` to its trigger. While the menu is open the tooltip would
  // sit over the menu's search field, so it is off.
  const menuOpen = buttonProps['aria-expanded'] === true || buttonProps['aria-expanded'] === 'true'

  const handleClearMouseDown = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
  }, [])

  const handleClear = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation()
      handleClearPerspective?.()
    },
    [handleClearPerspective],
  )

  return (
    <Card
      border
      className={
        stylex.props(styles.card, fullWidth ? styles.cardFullWidth : styles.cardInline).className
      }
      data-ui="GlobalPerspectiveButton"
      display="flex"
      flex="none"
      radius="full"
    >
      <Tooltip
        content={
          <VStack gap={2} style={{maxWidth: FULL_TEXT_TOOLTIP_MAX_WIDTH}}>
            {pickerLabel ? (
              <Text size={1} as="div" muted trim={true}>
                {pickerLabel}
              </Text>
            ) : null}
            <Text size={1} as="div" trim={true} weight={pickerLabel ? 'medium' : undefined}>
              {uncutText}
            </Text>
          </VStack>
        }
        portal
        disabled={menuOpen || (!pickerLabel && !showFullText)}
      >
        <UIButton
          {...buttonProps}
          aria-label={showFullText ? uncutText : buttonProps['aria-label']}
          className={stylex.props(styles.trigger, fullWidth && styles.triggerFullWidth).className}
          gap={2}
          icon={icon}
          iconRight={ChevronDownIcon}
          justify={fullWidth ? 'flex-start' : undefined}
          mode="bleed"
          padding={2}
          ref={ref}
          radius={0}
          text={fullWidth ? text : <AnimatedTextWidth text={label}>{label}</AnimatedTextWidth>}
        />
      </Tooltip>

      {handleClearPerspective ? (
        <>
          <div aria-hidden {...stylex.props(styles.divider)} />
          <Button
            aria-label={clearLabel}
            className={stylex.props(styles.clear).className}

            data-testid="global-perspective-button-clear"
            icon={ClearPerspectiveIcon}
            mode="bleed"
            onClick={handleClear}
            onMouseDown={handleClearMouseDown}
            tooltipProps={{content: clearLabel}}
          />
        </>
      ) : null}
    </Card>
  )
}
