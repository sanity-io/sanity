import {useCombobox} from '@astryxdesign/core/Selector'
import {Spinner} from '@astryxdesign/core/Spinner'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {
  cloneElement,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {StudioCard} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'

/**
 * An option of a {@link ReferenceCombobox}. Every option has a unique `value`, the id of the
 * document it stands for.
 *
 * @internal
 */
export interface ReferenceComboboxOption {
  value: string
}

/** @internal */
export interface ReferenceComboboxPopoverProps {
  /** The listbox, or `null` while there is nothing to list. */
  content: React.JSX.Element | null
  /** `true` while the results are not shown. */
  hidden: boolean
  inputElement: HTMLInputElement | null
  onMouseEnter: () => void
  onMouseLeave: () => void
}

/** @internal */
export type ReferenceComboboxProps<Option extends ReferenceComboboxOption> = {
  id: string
  /** The options to list, narrowed down to those that `filterOption` lets through. */
  options?: Option[]
  /** Whether an option matches the query. By default an option matches when its value contains it. */
  filterOption?: (query: string, option: Option) => boolean
  /** Renders one option. It must render an element that takes `selected`, `disabled` and `tabIndex`. */
  renderOption?: (option: Option) => React.JSX.Element
  /** The text shown in the input for the selected value while the user is not typing. */
  renderValue?: (value: string, option?: Option) => string
  /** Where to render the results, and what to anchor them to. */
  renderPopover: (props: ReferenceComboboxPopoverProps, ref: Ref<HTMLDivElement>) => ReactNode
  /** The selected value. A new one replaces what is shown and drops a pending query. */
  value?: string
  loading?: boolean
  readOnly?: boolean
  disabled?: boolean
  /** Shows a button that opens the results, and runs this when it is pressed. */
  openButton?: {onClick?: (event: MouseEvent<HTMLButtonElement>) => void}
  customValidity?: string
  /** Gets the selected value, or an empty string when the selection is cleared. */
  onChange?: (value: string) => void
  onSelect?: (value: string) => void
  /** The text of the query, or `null` when the user is not searching (any more). */
  onQueryChange?: (query: string | null) => void
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void
  autoFocus?: boolean
  placeholder?: string
  /** Not used: the field has the radius of the theme. */
  radius?: number
  ref?: Ref<HTMLInputElement>
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | 'onChange'
  | 'onSelect'
  | 'onFocus'
  | 'onBlur'
  | 'onKeyDown'
  | 'value'
  | 'id'
  | 'role'
  | 'type'
  | 'autoFocus'
  | 'placeholder'
  | 'disabled'
  | 'readOnly'
>

const styles = stylex.create({
  root: {
    position: 'relative',
    minWidth: 0,
  },
  field: {
    alignItems: 'center',
    backgroundColor: {
      'default': semantic['--sanity-color-input-default-enabled-bg'],
      ':hover': semantic['--sanity-color-input-default-hovered-bg'],
    },
    borderColor: {
      'default': semantic['--sanity-color-input-default-enabled-border'],
      ':hover': semantic['--sanity-color-input-default-hovered-border'],
    },
    borderRadius: primitives['--sanity-radius-2'],
    borderStyle: 'solid',
    borderWidth: 1,
    boxSizing: 'border-box',
    color: semantic['--sanity-color-input-default-enabled-fg'],
    display: 'flex',
    gap: primitives['--sanity-space-1'],
    minHeight: '33px',
    minWidth: 0,
    paddingInline: primitives['--sanity-space-1'],
    outlineColor: semantic['--sanity-color-focus-ring'],
    outlineOffset: semantic['--sanity-focus-ring-offset'],
    outlineStyle: {
      'default': 'none',
      ':focus-within': 'solid',
    },
    outlineWidth: semantic['--sanity-focus-ring-width'],
  },
  fieldReadOnly: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-bg'],
    borderColor: semantic['--sanity-color-input-default-read-only-border'],
    color: semantic['--sanity-color-input-default-read-only-fg'],
  },
  fieldDisabled: {
    backgroundColor: semantic['--sanity-color-input-default-disabled-bg'],
    borderColor: semantic['--sanity-color-input-default-disabled-border'],
    color: semantic['--sanity-color-input-default-disabled-fg'],
  },
  fieldInvalid: {
    backgroundColor: semantic['--sanity-color-input-invalid-enabled-bg'],
    borderColor: semantic['--sanity-color-input-invalid-enabled-border'],
    color: semantic['--sanity-color-input-invalid-enabled-fg'],
  },
  input: {
    'appearance': 'none',
    'backgroundColor': 'transparent',
    'borderWidth': 0,
    'boxSizing': 'border-box',
    'color': 'inherit',
    'flexBasis': '0%',
    'flexGrow': 1,
    'font': 'inherit',
    'fontFamily': primitives['--sanity-font-family-sans'],
    'fontSize': primitives['--sanity-font-text-2-font-size'],
    'lineHeight': primitives['--sanity-font-text-2-line-height'],
    'margin': 0,
    'minWidth': 0,
    'outline': 'none',
    'paddingBlock': primitives['--sanity-space-2'],
    'paddingInline': primitives['--sanity-space-2'],
    'textOverflow': 'ellipsis',
    '::placeholder': {
      color: semantic['--sanity-color-input-default-enabled-placeholder'],
    },
  },
  suffix: {
    alignItems: 'center',
    display: 'flex',
    flex: 'none',
    gap: primitives['--sanity-space-1'],
  },
  spinner: {
    alignItems: 'center',
    display: 'flex',
    flex: 'none',
  },
  results: {
    padding: primitives['--sanity-space-1'],
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: primitives['--sanity-space-1'],
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  option: {
    display: 'block',
  },
})

/**
 * The search field of the reference inputs: a text input that shows the selected document, and
 * lists the search results in a popover while the user types. It is the part of the `@sanity/ui`
 * `Autocomplete` the reference inputs used (the query, the selected value, the results popover
 * that the caller renders, the clear and open buttons, arrow key navigation), built on Astryx's
 * `useCombobox` contract: the focus stays in the input, and the active result is named by
 * `aria-activedescendant`.
 *
 * @internal
 */
export function ReferenceCombobox<Option extends ReferenceComboboxOption>(
  props: ReferenceComboboxProps<Option>,
) {
  const {
    id,
    options: optionsProp,
    filterOption = defaultFilterOption,
    renderOption = defaultRenderOption,
    renderValue = defaultRenderValue,
    renderPopover,
    value: valueProp,
    loading,
    readOnly,
    disabled,
    openButton,
    customValidity,
    onChange,
    onSelect,
    onQueryChange,
    onFocus,
    onBlur,
    onKeyDown,
    autoFocus,
    ref,
    radius: _radius,
    ...inputProps
  } = props

  const {t} = useTranslation()
  const allOptions = optionsProp ?? EMPTY_OPTIONS
  const [value, setValue] = useState<string | null>(valueProp || null)
  const [query, setQuery] = useState<string | null>(null)
  const options = !query ? allOptions : allOptions.filter((option) => filterOption(query, option))
  const [focused, setFocused] = useState(false)
  const [prevValueProp, setPrevValueProp] = useState(valueProp)

  // A new value from the parent replaces what is shown, unless it only echoes `onChange`
  if (valueProp !== prevValueProp) {
    setPrevValueProp(valueProp)
    if (valueProp !== undefined && (valueProp || null) !== value) {
      setValue(valueProp || null)
      setQuery(null)
    }
  }

  const [inputElement, setInputElement] = useState<HTMLInputElement | null>(null)
  const popoverMouseWithinRef = useRef(false)
  const rootElementRef = useRef<HTMLDivElement | null>(null)
  const resultsElementRef = useRef<HTMLDivElement | null>(null)
  const handlePopoverMouseEnter = useCallback(() => {
    popoverMouseWithinRef.current = true
  }, [])
  const handlePopoverMouseLeave = useCallback(() => {
    popoverMouseWithinRef.current = false
  }, [])
  const setResultsElement = useCallback((node: HTMLDivElement | null) => {
    resultsElementRef.current = node
  }, [])
  const inputElementRef = useRef<HTMLInputElement | null>(null)
  useImperativeHandle(inputElementRef, () => inputElement as HTMLInputElement, [inputElement])
  useImperativeHandle(ref, () => inputElement as HTMLInputElement, [inputElement])

  const listboxId = `${useId()}-listbox`
  const currentOption = value === null ? undefined : allOptions.find((o) => o.value === value)
  const querying = !disabled && query !== null && Boolean(loading || focused)
  const expanded = querying

  const dispatchBlur = (event: FocusEvent<HTMLInputElement>) => {
    setTimeout(() => {
      if (popoverMouseWithinRef.current) return
      const elements = [rootElementRef.current, resultsElementRef.current]
      const active = document.activeElement
      const focusInside = active !== null && elements.some((element) => element?.contains(active))
      if (focusInside) return

      setFocused(false)
      setQuery(null)
      popoverMouseWithinRef.current = false
      onQueryChange?.(null)
      onBlur?.(event)
    }, 0)
  }

  const selectValue = (nextValue: string) => {
    if (disabled) return
    setValue(nextValue)
    setQuery(null)
    popoverMouseWithinRef.current = false
    onSelect?.(nextValue)
    onChange?.(nextValue)
    onQueryChange?.(null)
    inputElementRef.current?.focus()
  }

  const combobox = useCombobox({
    selectableItems: options,
    isOpen: expanded,
    listboxId,
    value: value ?? undefined,
    onSelect: selectValue,
    // Hiding the list is the query's doing (see below), so there is nothing to open by key
    onOpen: () => false,
    onClose: () => undefined,
    isDisabled: disabled || readOnly,
  })
  const {setHighlightedIndex} = combobox
  const fieldProps = combobox.getFieldProps()
  // The options are named after their field and value (`author-option-authorA`), as the
  // `@sanity/ui` 4 autocomplete named them, so a result can be told from its value
  const optionId = (option: Option) => `${id}-option-${option.value}`
  const highlightedOption = expanded ? options[combobox.highlightedIndex] : undefined

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextQuery = event.currentTarget.value
    setHighlightedIndex(-1)
    setFocused(true)
    setQuery(nextQuery)
    onQueryChange?.(nextQuery)
  }

  const handleInputFocus = (event: FocusEvent<HTMLInputElement>) => {
    if (focused) return
    setFocused(true)
    onFocus?.(event)
  }

  const handleClear = () => {
    setHighlightedIndex(-1)
    setQuery(null)
    setValue(null)
    onChange?.('')
    onQueryChange?.(null)
    inputElementRef.current?.focus()
  }

  const handleOpenClick = (event: MouseEvent<HTMLButtonElement>) => {
    setQuery((current) => current ?? (value ? renderValue(value, currentOption) : ''))
    openButton?.onClick?.(event)
    requestAnimationFrame(() => inputElementRef.current?.focus())
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.key === 'Escape') {
      // While there is a list or a query to dismiss this press is the combobox's: claiming it keeps
      // the dialog or popover the field sits in open, and the next press closes that
      if (expanded || query !== null) event.preventDefault()
      setHighlightedIndex(-1)
      setFocused(false)
      setQuery(null)
      popoverMouseWithinRef.current = false
      onQueryChange?.(null)
      return
    }
    fieldProps.onKeyDown(event)
  }

  useEffect(() => {
    inputElement?.setCustomValidity(customValidity ?? '')
  }, [customValidity, inputElement])

  const inputValue =
    query === null ? (value === null ? '' : renderValue(value, currentOption)) : query

  const listbox =
    options.length === 0 ? null : (
      <div {...stylex.props(styles.results)} data-ui="AutoComplete__results">
        <ul
          {...stylex.props(styles.list)}
          {...combobox.getListboxProps()}
          aria-labelledby={id}
          data-ui="AutoComplete__resultsList"
        >
          {options.map((option, index) => {
            const active = index === combobox.highlightedIndex
            return (
              <li
                key={option.value}
                data-ui="AutocompleteOption"
                {...stylex.props(styles.option)}
                {...combobox.getOptionProps(index)}
                id={optionId(option)}
              >
                {cloneElement(renderOption(option), {
                  disabled: loading,
                  selected: active,
                  tabIndex: -1,
                } as Record<string, unknown>)}
              </li>
            )
          })}
        </ul>
      </div>
    )

  const showClear = !loading && !disabled && !readOnly && value !== null
  const showOpen = !disabled && !readOnly && Boolean(openButton)

  return (
    <div
      data-ui="Autocomplete"
      onBlur={(event) => dispatchBlur(event as unknown as FocusEvent<HTMLInputElement>)}
      ref={rootElementRef}
      {...stylex.props(styles.root)}
    >
      <div
        {...stylex.props(
          styles.field,
          readOnly ? styles.fieldReadOnly : null,
          disabled ? styles.fieldDisabled : null,
          customValidity ? styles.fieldInvalid : null,
        )}
      >
        <input
          {...inputProps}
          {...fieldProps}
          aria-activedescendant={highlightedOption ? optionId(highlightedOption) : undefined}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          autoFocus={autoFocus}
          disabled={disabled}
          id={id}
          aria-invalid={customValidity ? true : undefined}
          inputMode="search"
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onKeyDown={handleKeyDown}
          readOnly={readOnly}
          ref={setInputElement}
          spellCheck={false}
          type="text"
          value={inputValue}
          {...stylex.props(styles.input)}
        />
        <div {...stylex.props(styles.suffix)}>
          {loading && (
            <span {...stylex.props(styles.spinner)}>
              <Spinner shade="subtle" size="sm" />
            </span>
          )}
          {showClear && (
            <Button
              aria-label={t('inputs.reference.action.clear')}
              icon={CloseIcon}
              mode="bleed"
              onClick={handleClear}
              onFocus={() => setFocused(true)}
              paddingY={2}
              tooltipProps={null}
            />
          )}
          {showOpen && (
            <Button
              aria-hidden={querying}
              aria-label={OPEN_BUTTON_LABEL}
              disabled={querying}
              icon={ChevronDownIcon}
              mode="bleed"
              onClick={handleOpenClick}
              paddingY={2}
              tooltipProps={null}
            />
          )}
        </div>
      </div>
      <RenderPopover
        content={listbox}
        hidden={!expanded}
        inputElement={inputElement}
        onMouseEnter={handlePopoverMouseEnter}
        onMouseLeave={handlePopoverMouseLeave}
        renderPopover={renderPopover}
        resultsElementRef={setResultsElement}
      />
    </div>
  )
}

const EMPTY_OPTIONS: never[] = []

// The `@sanity/ui` autocomplete labelled its open button the same way. There is no studio string for it.
const OPEN_BUTTON_LABEL = 'Open'

function RenderPopover(
  props: ReferenceComboboxPopoverProps & {
    renderPopover: ReferenceComboboxProps<ReferenceComboboxOption>['renderPopover']
    resultsElementRef: Ref<HTMLDivElement>
  },
) {
  const {renderPopover, resultsElementRef, ...popoverProps} = props
  return renderPopover(popoverProps, resultsElementRef)
}

function defaultRenderOption(option: ReferenceComboboxOption): React.JSX.Element {
  return (
    <StudioCard as="button" type="button" padding={3} radius={2} tone="inherit">
      <Text maxLines={1}>{option.value}</Text>
    </StudioCard>
  )
}

function defaultFilterOption(query: string, option: ReferenceComboboxOption): boolean {
  return option.value.toLowerCase().includes(query.toLowerCase())
}

function defaultRenderValue(value: string, option?: ReferenceComboboxOption): string {
  return option ? option.value : value
}
