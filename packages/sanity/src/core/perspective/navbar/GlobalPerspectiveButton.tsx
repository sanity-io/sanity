import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CloseIcon} from '@sanity/icons/Close'
import {Flex, Text, VStack} from '@sanity/ui'
import {clsx} from 'clsx'
import {
  type ComponentPropsWithoutRef,
  type MouseEvent,
  type RefAttributes,
  useCallback,
} from 'react'

import {Button, type ButtonProps} from '../../../ui-components/button/Button'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {truncateString} from '../../util/unicodeString'
import {AnimatedTextWidth} from './AnimatedTextWidth'
import {
  perspectiveButtonCard,
  perspectiveButtonCardFullWidth,
  perspectiveButtonCardInline,
  perspectiveButtonClear,
  perspectiveButtonDivider,
  perspectiveButtonLabelFullWidth,
  perspectiveButtonTrigger,
  perspectiveButtonTriggerFullWidth,
} from './GlobalPerspectiveButton.css'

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
} & Omit<ComponentPropsWithoutRef<'button'>, 'children' | 'title'> &
  RefAttributes<HTMLButtonElement>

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
    <Flex
      border
      className={clsx(
        perspectiveButtonCard,
        fullWidth ? perspectiveButtonCardFullWidth : perspectiveButtonCardInline,
      )}
      data-ui="GlobalPerspectiveButton"
      flexBasis="auto"
      flexGrow={0}
      flexShrink={0}
      radius="full"
      tone="default"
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
        <Button
          {...buttonProps}
          aria-label={showFullText ? uncutText : buttonProps['aria-label']}
          className={clsx(perspectiveButtonTrigger, fullWidth && perspectiveButtonTriggerFullWidth)}
          icon={icon}
          iconRight={ChevronDownIcon}
          justify={fullWidth ? 'flex-start' : undefined}
          mode="bleed"
          ref={ref}
          tooltipProps={null}
        >
          {fullWidth ? (
            <Text
              className={perspectiveButtonLabelFullWidth}
              size={1}
              trim
              truncate={1}
              weight="medium"
            >
              {text}
            </Text>
          ) : (
            <AnimatedTextWidth text={label}>
              <Text size={1} trim weight="medium">
                {label}
              </Text>
            </AnimatedTextWidth>
          )}
        </Button>
      </Tooltip>

      {handleClearPerspective ? (
        <>
          <div aria-hidden className={perspectiveButtonDivider} />
          <Button
            aria-label={clearLabel}
            className={perspectiveButtonClear}
            data-testid="global-perspective-button-clear"
            icon={CloseIcon}
            mode="bleed"
            onClick={handleClear}
            onMouseDown={handleClearMouseDown}
            tooltipProps={{content: clearLabel}}
          />
        </>
      ) : null}
    </Flex>
  )
}
