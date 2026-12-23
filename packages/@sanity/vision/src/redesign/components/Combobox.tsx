import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {
  type ChangeEvent,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Box, Divider, Eyebrow, IconButton, Popover, TextInput} from 'ui5'

import {visionLocaleNamespace} from '../../i18n'
import {cx} from '../util/cx'
import * as styles from './Combobox.module.css'
import * as redesignStyles from './redesign.module.css'
import * as themeStyles from './themeTokens.module.css'

/** Room at the input's end for the toggle, so typed text never runs under it */
const LAST_OPTION = Number.POSITIVE_INFINITY
const INPUT_STYLE: CSSProperties = {paddingInlineEnd: 32}

/**
 * No taller than the room the viewport leaves; past that the options scroll. The margin is the gap
 * to the input on whichever side the list opens. `styles.list` widens it to the input.
 */
function popoverStyle(minWidth: string | undefined): CSSProperties {
  return {
    ...(minWidth && {'--combobox-list-min-width': minWidth}),
    maxWidth: 'calc(100vw - 2 * var(--sui-space-2))',
    maxHeight: 'min(20rem, calc(100dvh - 2 * var(--sui-space-2)))',
    marginBlock: 'var(--sui-space-1)',
  }
}

export interface ComboboxGroup {
  key: string
  /** The heading over the group; without one the group only gets a divider */
  label?: string
}

export interface ComboboxProps<T> {
  'id': string
  /** The input's text */
  'value': string
  /** Called with the text as it is typed, and with the value of an option that is picked */
  'onChange': (value: string) => void
  'options': readonly T[]
  'getOptionValue': (option: T) => string
  /** Narrows the options to the text typed since the list opened. Without it, every option shows. */
  'filterOption'?: (query: string, option: T) => boolean
  /** Runs of options with the same group get a divider, and a heading, while nothing is typed */
  'getOptionGroup'?: (option: T) => ComboboxGroup
  'renderOption': (option: T) => ReactNode
  /** Called with the text typed since the list opened, and `null` until then and once it closes */
  'onQueryChange'?: (query: string | null) => void
  'onOpenChange'?: (open: boolean) => void
  /** Shows a spinner on the toggle, while the options are fetched */
  'loading'?: boolean
  'disabled'?: boolean
  /** Why the value is invalid, reported by the input like a native constraint */
  'customValidity'?: string
  'placeholder'?: string
  'maxLength'?: number
  'aria-label'?: string
  'data-testid'?: string
  'onBlur'?: (event: FocusEvent<HTMLInputElement>) => void
  /** The list's minimum width, when the options need more room than the input has */
  'popoverMinWidth'?: string
}

interface Segment<T> {
  group: ComboboxGroup | undefined
  items: {option: T; index: number}[]
}

function toSegments<T>(
  options: readonly T[],
  getOptionGroup: ((option: T) => ComboboxGroup) | undefined,
): Segment<T>[] {
  const segments: Segment<T>[] = []
  options.forEach((option, index) => {
    const group = getOptionGroup?.(option)
    const last = segments.at(-1)
    if (last && last.group?.key === group?.key) last.items.push({option, index})
    else segments.push({group, items: [{option, index}]})
  })
  return segments
}

/**
 * A text input with a list of options to pick from, in the WAI-ARIA combobox pattern: focus stays
 * in the input while the arrow keys move through the options (`aria-activedescendant`), Enter picks
 * the highlighted one, and Escape closes the list. Any other text can still be typed. The list
 * opens on typing, on an arrow key and from the toggle at the input's end.
 */
export function Combobox<T>(props: ComboboxProps<T>) {
  const {
    id,
    value,
    onChange,
    options,
    getOptionValue,
    filterOption,
    getOptionGroup,
    renderOption,
    onQueryChange,
    onOpenChange,
    loading = false,
    disabled = false,
    customValidity,
    placeholder,
    maxLength,
    onBlur,
    popoverMinWidth,
  } = props
  const {t} = useTranslation(visionLocaleNamespace)
  const popoverId = useId()
  const listboxId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  // Only a keyboard move scrolls the highlighted option into view; a hovered one is already there
  const scrollToActive = useRef(false)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState<string | null>(null)
  const [requestedIndex, setActiveIndex] = useState(-1)

  const visible =
    query === null || !filterOption
      ? options
      : options.filter((option) => filterOption(query, option))
  // `LAST_OPTION` follows the end of the list, so ArrowUp on a list whose options are still
  // loading highlights the last one once they arrive
  const activeIndex = Math.min(requestedIndex, visible.length - 1)
  const activeOption = activeIndex >= 0 ? visible[activeIndex] : undefined
  const shown = open && !disabled && visible.length > 0
  const optionId = (index: number) => `${listboxId}-option-${index}`

  useEffect(() => {
    inputRef.current?.setCustomValidity(customValidity ?? '')
  }, [customValidity])

  // `Popover.Content` is an auto popover, which a press on the input or the chevron would
  // light-dismiss, as they sit outside it. As a manual popover it closes only when the combobox
  // closes it: on blur, Escape, a pick or the chevron. Switched while closed: switching an open
  // popover hides it
  useEffect(() => {
    if (popoverRef.current) popoverRef.current.popover = 'manual'
  }, [])

  useEffect(() => {
    if (!shown || activeIndex < 0 || !scrollToActive.current) return
    scrollToActive.current = false
    document
      .getElementById(`${listboxId}-option-${activeIndex}`)
      ?.scrollIntoView?.({block: 'nearest'})
  }, [activeIndex, listboxId, shown])

  const changeQuery = (next: string | null) => {
    setQuery(next)
    onQueryChange?.(next)
  }

  // The list stays open, as a native popover, for as long as `open` is; it is hidden while it has
  // no options to show, so options that arrive later (a search) show without reopening it
  const openList = (nextActiveIndex: number) => {
    setActiveIndex(nextActiveIndex)
    scrollToActive.current = true
    if (open) return
    setOpen(true)
    onOpenChange?.(true)
    const popover = popoverRef.current
    if (popover && !popover.matches(':popover-open')) popover.showPopover()
  }

  const closeList = () => {
    setActiveIndex(-1)
    if (query !== null) changeQuery(null)
    if (!open) return
    setOpen(false)
    onOpenChange?.(false)
    const popover = popoverRef.current
    if (popover?.matches(':popover-open')) popover.hidePopover()
  }

  const pick = (option: T) => {
    onChange(getOptionValue(option))
    closeList()
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.currentTarget.value
    onChange(text)
    changeQuery(text)
    openList(-1)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // oxlint-disable-next-line typescript/no-deprecated -- Safari reports the Enter that ends an IME composition with keyCode 229 and isComposing false
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        if (event.metaKey || event.ctrlKey) return
        event.preventDefault()
        const down = event.key === 'ArrowDown'
        if (event.altKey) {
          if (down) openList(-1)
          else closeList()
          return
        }
        if (!open) {
          openList(down ? 0 : LAST_OPTION)
          return
        }
        const count = visible.length
        if (count === 0) return
        scrollToActive.current = true
        if (down) setActiveIndex(activeIndex < 0 || activeIndex >= count - 1 ? 0 : activeIndex + 1)
        else setActiveIndex(activeIndex <= 0 || activeIndex >= count ? count - 1 : activeIndex - 1)
        return
      }
      case 'Enter': {
        if (!shown || activeOption === undefined) return
        // Picking is all Enter does here: it does not also submit what holds the field
        event.preventDefault()
        event.stopPropagation()
        pick(activeOption)
        return
      }
      case 'Escape': {
        if (!shown) {
          closeList()
          return
        }
        // Closes the list only, not a dialog or panel that holds the field
        event.preventDefault()
        event.stopPropagation()
        closeList()
        return
      }
      default:
    }
  }

  const segments =
    query === null ? toSegments(visible, getOptionGroup) : toSegments(visible, undefined)

  return (
    <div className={styles.root} style={{anchorName: `--sui-anchor-${popoverId}`}}>
      <TextInput
        aria-activedescendant={
          shown && activeOption !== undefined ? optionId(activeIndex) : undefined
        }
        aria-autocomplete="list"
        aria-controls={shown ? listboxId : undefined}
        aria-expanded={shown}
        aria-label={props['aria-label']}
        autoComplete="off"
        data-testid={props['data-testid']}
        disabled={disabled}
        hasError={Boolean(customValidity)}
        id={id}
        maxLength={maxLength}
        onBlur={(event) => {
          closeList()
          onBlur?.(event)
        }}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        ref={inputRef}
        role="combobox"
        spellCheck={false}
        style={INPUT_STYLE}
        value={value}
      />
      <div className={styles.suffix}>
        <IconButton
          aria-controls={shown ? listboxId : undefined}
          aria-expanded={shown}
          aria-label={t('vision.combobox.show-options')}
          disabled={disabled}
          icon={ChevronDownIcon}
          // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
          level="tertiary"
          loading={loading}
          onClick={() => {
            if (shown) {
              closeList()
              return
            }
            inputRef.current?.focus()
            changeQuery(null)
            openList(-1)
          }}
          // Keeps the focus in the input
          onMouseDown={(event) => event.preventDefault()}
          tabIndex={-1}
        />
      </div>
      <Popover id={popoverId}>
        <Popover.Content
          className={cx(styles.list, redesignStyles.popoverScroll, themeStyles.themeTokens)}
          fullBleed
          hidden={!shown}
          onMouseDown={(event) => event.preventDefault()}
          placement="bottom-start"
          ref={popoverRef}
          style={popoverStyle(popoverMinWidth)}
        >
          {open && (
            <Box
              aria-busy={loading || undefined}
              aria-label={props['aria-label']}
              id={listboxId}
              padding={1}
              role="listbox"
            >
              {segments.map((segment, segmentIndex) => {
                const optionNodes = segment.items.map(({option, index}) => (
                  <div
                    aria-selected={index === activeIndex}
                    className={styles.option}
                    data-active={index === activeIndex}
                    id={optionId(index)}
                    key={getOptionValue(option)}
                    onClick={() => pick(option)}
                    onPointerMove={() => {
                      if (index !== activeIndex) setActiveIndex(index)
                    }}
                    role="option"
                  >
                    {renderOption(option)}
                  </div>
                ))
                const key = segment.group?.key ?? String(segmentIndex)
                const labelId = `${listboxId}-group-${segmentIndex}`
                return (
                  <div
                    aria-labelledby={segment.group?.label ? labelId : undefined}
                    key={key}
                    role={segment.group?.label ? 'group' : undefined}
                  >
                    {segmentIndex > 0 && (
                      <Box aria-hidden paddingY={1}>
                        <Divider />
                      </Box>
                    )}
                    {segment.group?.label && (
                      <Box paddingBottom={1} paddingLeft={2} paddingTop={2}>
                        <Eyebrow id={labelId} muted size={0}>
                          {segment.group.label}
                        </Eyebrow>
                      </Box>
                    )}
                    {optionNodes}
                  </div>
                )
              })}
            </Box>
          )}
        </Popover.Content>
      </Popover>
    </div>
  )
}
