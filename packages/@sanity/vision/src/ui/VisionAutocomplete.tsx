import {Icon} from '@astryxdesign/core/Icon'
import {Popover} from '@astryxdesign/core/Popover'
import {Spinner} from '@astryxdesign/core/Spinner'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {SelectIcon} from '@sanity/icons/Select'
import * as stylex from '@stylexjs/stylex'
import {
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'

import {VisionInput} from './inputs'

const styles = stylex.create({
  root: {
    display: 'block',
    position: 'relative',
    width: '100%',
  },
  openButton: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    borderWidth: 0,
    bottom: 0,
    color: 'var(--card-icon-color)',
    cursor: 'default',
    display: 'flex',
    padding: `0 ${primitives['--sanity-space-2']}`,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  listbox: {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    maxHeight: 'calc(100dvb - 32px)',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    padding: primitives['--sanity-space-1'],
  },
  option: {
    display: 'block',
    outline: 'none',
  },
  loading: {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'center',
    padding: primitives['--sanity-space-2'],
  },
})

export interface VisionAutocompleteOption {
  value: string
}

export interface VisionAutocompleteProps<Option extends VisionAutocompleteOption> {
  'id'?: string
  'aria-label'?: string
  'data-testid'?: string
  /** The text in the input */
  'value': string
  /** The options to list, which `filterOption` narrows by what is typed */
  'options': readonly Option[]
  /** Whether an option is listed for the text in the input. Every option is, without it. */
  'filterOption'?: (query: string, option: Option) => boolean
  /** An option of the list. `active` marks the one the arrow keys are on. */
  'renderOption': (option: Option, state: {active: boolean}) => ReactNode
  /** Called with the value of an option that was picked */
  'onChange': (value: string) => void
  /**
   * Called with the text in the input as it is typed, and as the list opens, and with `null`
   * as the list closes
   */
  'onQueryChange'?: (query: string | null) => void
  'onBlur'?: (event: FocusEvent<HTMLInputElement>) => void
  'customValidity'?: string
  'disabled'?: boolean
  /** Shows a spinner under the options while they load */
  'loading'?: boolean
  'maxLength'?: number
  'placeholder'?: string
  'fontSize'?: number
  'padding'?: number
  /** Adds a button that opens the list */
  'openButton'?: boolean
  /** Keeps the list as wide as the input, by default; it is as wide as its options otherwise */
  'matchInputWidth'?: boolean
  /** The narrowest the list is, when it is not as wide as the input */
  'minListWidth'?: number
}

/**
 * A text input with a list of options under it, which narrows as the text changes. The text can
 * be anything: an option only fills it in. Arrow keys move through the list, Enter picks the option
 * they are on, and Escape closes it.
 */
export function VisionAutocomplete<Option extends VisionAutocompleteOption>(
  props: VisionAutocompleteProps<Option>,
) {
  const {
    'id': idProp,
    'aria-label': ariaLabel,
    'data-testid': testId,
    value,
    options,
    filterOption,
    renderOption,
    onChange,
    onQueryChange,
    onBlur,
    customValidity,
    disabled,
    loading,
    maxLength,
    placeholder,
    fontSize = 1,
    padding = 2,
    openButton,
    matchInputWidth = true,
    minListWidth,
  } = props
  const fallbackId = useId()
  const inputId = idProp ?? fallbackId
  const listboxId = `${inputId}-listbox`
  // The text typed while the list is open, `null` while it is closed. It is the text the input
  // shows, which the owner's `value` follows without ever resetting.
  const [query, setQuery] = useState<string | null>(null)
  const open = query !== null
  const [activeIndex, setActiveIndex] = useState(-1)
  const anchorRef = useRef<HTMLElement>(null)
  const [anchorWidth, setAnchorWidth] = useState<number | undefined>(undefined)

  // A change of `value` that the typing did not make, a clear button say, ends the edit. The
  // owner holds `value` still while the list is open, so typing never changes it.
  const [previousValue, setPreviousValue] = useState(value)
  if (value !== previousValue) {
    setPreviousValue(value)
    if (query !== null) {
      setQuery(null)
      setActiveIndex(-1)
    }
  }

  const listed = useMemo(
    () =>
      filterOption
        ? options.filter((option) => filterOption(query ?? value, option))
        : [...options],
    [filterOption, options, query, value],
  )

  const openList = () => {
    if (open || disabled) return
    setAnchorWidth(anchorRef.current?.getBoundingClientRect().width)
    setActiveIndex(-1)
    setQuery(value)
    onQueryChange?.(value)
  }

  const closeList = () => {
    if (!open) return
    setQuery(null)
    setActiveIndex(-1)
    onQueryChange?.(null)
  }

  const pick = (option: Option) => {
    onChange(option.value)
    closeList()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        openList()
        return
      }
      if (listed.length === 0) return
      const step = event.key === 'ArrowDown' ? 1 : -1
      const count = listed.length
      setActiveIndex((current) =>
        step === 1 ? (current + 1) % count : current <= 0 ? count - 1 : current - 1,
      )
    } else if (event.key === 'Enter' && open && activeIndex >= 0 && listed[activeIndex]) {
      event.preventDefault()
      pick(listed[activeIndex])
    } else if (event.key === 'Escape' && open) {
      // Closes the list and nothing around it, such as a dialog the field sits in
      event.stopPropagation()
      closeList()
    } else if (event.key === 'Tab') {
      closeList()
    }
  }

  return (
    <span data-ui="Autocomplete" ref={anchorRef} {...stylex.props(styles.root)}>
      <Popover
        anchorRef={anchorRef as RefObject<HTMLElement>}
        content={
          <div
            {...stylex.props(styles.listbox)}
            id={listboxId}
            // The input keeps focus while the list is used
            onMouseDown={(event) => event.preventDefault()}
            role="listbox"
            style={{
              minWidth: matchInputWidth ? anchorWidth : minListWidth,
            }}
          >
            {listed.map((option, index) => (
              <div
                {...stylex.props(styles.option)}
                aria-selected={index === activeIndex}
                id={`${listboxId}-${index}`}
                key={option.value}
                onClick={() => pick(option)}
                onMouseMove={() => setActiveIndex(index)}
                role="option"
              >
                {renderOption(option, {active: index === activeIndex})}
              </div>
            ))}
            {loading ? (
              <div {...stylex.props(styles.loading)}>
                <Spinner shade="subtle" size="sm" />
              </div>
            ) : null}
          </div>
        }
        hasAutoFocus={false}
        hasCloseButton={false}
        hasEscapeDismiss={false}
        hasLightDismiss={false}
        isModal={false}
        isOpen={open && (listed.length > 0 || Boolean(loading))}
        padding={0}
        placement="below"
        role="none"
      />
      <VisionInput
        aria-activedescendant={activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined}
        aria-autocomplete="list"
        aria-controls={open ? listboxId : undefined}
        aria-expanded={open}
        aria-label={ariaLabel}
        autoComplete="off"
        customValidity={customValidity}
        data-testid={testId}
        disabled={disabled}
        fontSize={fontSize}
        id={inputId}
        maxLength={maxLength}
        onBlur={(event) => {
          closeList()
          onBlur?.(event)
        }}
        onChange={(event) => {
          const next = event.currentTarget.value
          if (!open) {
            // Typing opens the list, which reports the text it opened on before the edit
            setAnchorWidth(anchorRef.current?.getBoundingClientRect().width)
            setActiveIndex(-1)
            onQueryChange?.(value)
          }
          setQuery(next)
          onQueryChange?.(next)
        }}
        onClick={openList}
        onKeyDown={handleKeyDown}
        padding={padding}
        placeholder={placeholder}
        role="combobox"
        style={openButton ? {paddingRight: '2rem'} : undefined}
        value={query ?? value}
      />
      {openButton ? (
        <button
          {...stylex.props(styles.openButton)}
          aria-hidden
          disabled={disabled}
          onClick={() => (open ? closeList() : openList())}
          onMouseDown={(event) => event.preventDefault()}
          tabIndex={-1}
          type="button"
        >
          <Icon icon={SelectIcon} size="sm" />
        </button>
      ) : null}
    </span>
  )
}
