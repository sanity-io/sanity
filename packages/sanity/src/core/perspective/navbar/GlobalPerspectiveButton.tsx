import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentProps, type MouseEvent, useCallback} from 'react'

import {Button, type ButtonProps} from '../../../ui-components/button/Button'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {StudioCard} from '../../astryx'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {truncateString} from '../../util/unicodeString'
import {AnimatedTextWidth} from './AnimatedTextWidth'

/** Large enough that the 31px controls become a pill. */
const PILL_RADIUS = '9999px'

/**
 * The height of the controls in the pill. With the border the chip is 33px tall, as tall as the
 * classic releases pill.
 */
const PILL_HEIGHT = '31px'

const styles = stylex.create({
  // Centers the trigger and the clear control in the pill, and clips their hover fill to it. The
  // clip also cuts off a square focus ring at the corners, so each control rounds the corners that
  // meet the pill. The chip stays as wide as the trigger, including when it is not a flex item.
  card: {
    alignItems: 'center',
    borderRadius: PILL_RADIUS,
    display: 'flex',
    flex: 'none',
    overflow: 'hidden',
    width: 'fit-content',
  },
  // In the navbar row, whose buttons are 25px tall. Like the classic releases pill, the 33px chip
  // overhangs them by 4px above and below, into the navbar's padding, so it does not make the
  // navbar taller.
  cardInline: {
    marginBlock: -4,
  },
  // The chip fills its parent instead of fitting the trigger. The nav drawer stacks these chips,
  // so they keep their full height there instead of overhanging their neighbours.
  cardFullWidth: {
    width: '100%',
  },
  divider: {
    alignSelf: 'stretch',
    backgroundColor: 'var(--card-border-color)',
    flex: 'none',
    height: PILL_HEIGHT,
    width: 1,
  },
  clear: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: PILL_RADIUS,
    borderTopLeftRadius: 0,
    borderTopRightRadius: PILL_RADIUS,
    height: PILL_HEIGHT,
    paddingInline: 2,
  },
  clearIcon: {
    transform: 'scale(0.65)',
  },
  // The left corners follow the pill. The right corners do too when this is the only control: a
  // clear button beside it keeps that edge square.
  trigger: {
    borderBottomLeftRadius: PILL_RADIUS,
    borderTopLeftRadius: PILL_RADIUS,
    height: PILL_HEIGHT,
    paddingInlineEnd: 4,
    paddingInlineStart: 6,
  },
  triggerOnly: {
    borderBottomRightRadius: PILL_RADIUS,
    borderTopRightRadius: PILL_RADIUS,
  },
  // The trigger takes the width the clear control leaves
  triggerFullWidth: {
    flex: 1,
    minWidth: 0,
  },
  // The label takes the rest of the row and may shrink below its text, so a long label truncates
  // with an ellipsis and the caret stays at the far edge
  fullWidthLabel: {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    textAlign: 'start',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  tooltipContent: {
    maxWidth: '300px',
  },
})

function ClearIcon() {
  return <CloseIcon {...stylex.props(styles.clearIcon)} />
}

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
  icon: ButtonProps['icon']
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
} & Omit<
  ComponentProps<typeof Button>,
  'children' | 'icon' | 'iconRight' | 'mode' | 'text' | 'tooltipProps' | 'width'
>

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

  const triggerClassName = stylex.props(
    styles.trigger,
    !handleClearPerspective && styles.triggerOnly,
    fullWidth && styles.triggerFullWidth,
  ).className

  return (
    <StudioCard
      border
      data-ui="GlobalPerspectiveButton"
      xstyle={[styles.card, fullWidth ? styles.cardFullWidth : styles.cardInline]}
    >
      <Tooltip
        content={
          <VStack gap={2} xstyle={styles.tooltipContent}>
            {pickerLabel ? (
              <Text as="div" color="secondary" hasCapsize type="supporting">
                {pickerLabel}
              </Text>
            ) : null}
            <Text as="div" hasCapsize type="supporting" weight={pickerLabel ? 'medium' : undefined}>
              {uncutText}
            </Text>
          </VStack>
        }
        portal
        disabled={menuOpen || (!pickerLabel && !showFullText)}
      >
        <Button
          {...buttonProps}
          aria-label={showFullText ? uncutText : buttonProps['aria-label']}
          className={clsx(triggerClassName, buttonProps.className)}
          icon={icon}
          iconRight={ChevronDownIcon}
          justify={fullWidth ? 'flex-start' : undefined}
          mode="bleed"
          ref={ref}
          text={label}
          tooltipProps={null}
        >
          {fullWidth ? (
            <span {...stylex.props(styles.fullWidthLabel)}>{text}</span>
          ) : (
            <AnimatedTextWidth text={label}>{label}</AnimatedTextWidth>
          )}
        </Button>
      </Tooltip>

      {handleClearPerspective ? (
        <>
          <div aria-hidden {...stylex.props(styles.divider)} />
          <Button
            aria-label={clearLabel}
            className={stylex.props(styles.clear).className}
            data-testid="global-perspective-button-clear"
            icon={ClearIcon}
            mode="bleed"
            onClick={handleClear}
            onMouseDown={handleClearMouseDown}
            tooltipProps={{content: clearLabel}}
          />
        </>
      ) : null}
    </StudioCard>
  )
}
