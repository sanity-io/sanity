import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CloseIcon} from '@sanity/icons/Close'
import {
  type ComponentProps,
  type CSSProperties,
  type FocusEvent,
  type JSX,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  cloneElement,
  useCallback,
  useDeferredValue,
  useEffect,
  useImperativeHandle,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react'
import {useTranslation} from 'sanity/i18n'
import {IconButton, type Placement, Spinner, Text, TextInput} from '@sanity/ui'

import {visionLocaleNamespace} from '../../i18n'
import {cx} from '../util/cx'
import * as themeStyles from './themeTokens.module.css'
import * as styles from './VisionAutocomplete.module.css'
import {VisionPopover} from './VisionPopover'

export interface AutocompleteOption {
  value: string
}

export interface VisionAutocompleteProps<Option extends AutocompleteOption = AutocompleteOption> {
  /** Marks the input as invalid with this message, and sets it as the input's custom validity */
  customValidity?: string
  /**
   * Whether an option matches the query the input holds. Without it an option matches when its
   * value contains the query.
   */
  filterOption?: (query: string, option: Option) => boolean
  id: string
  /** Shows a spinner in place of the clear button: the options are on their way */
  loading?: boolean
  onChange?: (value: string) => void
  /** Called with the text typed, and with `null` when the list closes */
  onQueryChange?: (query: string | null) => void
  /** Shows a button at the end of the input that opens the list */
  openButton?: boolean
  options?: Option[]
  /** 3 or more gives the input the loose density, less the regular one */
  padding?: number
  popover?: {
    className?: string
    constrainSize?: boolean
    matchReferenceWidth?: boolean
    placement?: Placement
  }
  /** What each option looks like. It receives `selected`, `disabled` and `tabIndex`. */
  renderOption?: (option: Option) => JSX.Element
  /**
   * The current value. A changed `value` replaces the value shown and drops a pending query,
   * unless it equals the value shown (a parent echoing `onChange`).
   */
  value?: string
}

interface AutocompleteState {
  activeValue: string | null
  focused: boolean
  listFocused: boolean
  query: string | null
  value: string | null
}

type AutocompleteMsg =
  | {type: 'root/blur'}
  | {type: 'root/clear'}
  | {type: 'root/escape'}
  | {type: 'root/open'; query: string | null}
  | {type: 'root/setActiveValue'; value: string; listFocused?: boolean}
  | {type: 'root/setListFocused'; listFocused: boolean}
  | {type: 'input/change'; query: string | null}
  | {type: 'input/focus'}
  | {type: 'value/change'; value: string | null}

function autocompleteReducer(state: AutocompleteState, msg: AutocompleteMsg): AutocompleteState {
  switch (msg.type) {
    case 'input/change':
      return {...state, activeValue: null, focused: true, query: msg.query}
    case 'input/focus':
      return {...state, focused: true}
    case 'root/blur':
    case 'root/escape':
      return {
        ...state,
        activeValue: state.value || state.activeValue,
        focused: false,
        listFocused: false,
        query: null,
      }
    case 'root/clear':
      return {...state, activeValue: null, query: null, value: null}
    case 'root/open':
      return {...state, query: state.query ?? msg.query}
    case 'root/setActiveValue':
      return {
        ...state,
        activeValue: msg.value,
        listFocused: msg.listFocused || state.listFocused,
      }
    case 'root/setListFocused':
      return {...state, listFocused: msg.listFocused}
    case 'value/change':
      return {...state, activeValue: msg.value, query: null, value: msg.value}
    default:
      return state
  }
}

const LISTBOX_IGNORE_KEYS = new Set([
  'Control',
  'Shift',
  'Alt',
  'Enter',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Meta',
  'Tab',
  'CapsLock',
])

const EMPTY_OPTIONS: never[] = []

const DEFAULT_FILTER_OPTION = (query: string, option: AutocompleteOption) =>
  option.value.toLowerCase().includes(query.toLowerCase())

/** An id for an option: a value may have spaces, which an id reference cannot. */
function optionId(id: string, value: string): string {
  return `${id}-option-${value.replaceAll(/\s+/g, '_')}`
}

function focusFirstDescendant(element: HTMLElement): boolean {
  const target = element.querySelector<HTMLElement>(
    'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
  )
  if (!target) {
    if (element.tabIndex < 0) return false
    element.focus({preventScroll: true})
    return true
  }
  target.focus({preventScroll: true})
  return true
}

export interface AutocompleteOptionRowProps {
  'children'?: ReactNode
  'data-testid'?: string
  /** Set by the autocomplete on the option it highlights */
  'selected'?: boolean
  'disabled'?: boolean
  'tabIndex'?: number
}

/**
 * The row of a custom option. The autocomplete gives the element `renderOption` returns its
 * `selected`, `disabled` and `tabIndex`, which this takes and draws as the option's highlight.
 */
export function AutocompleteOptionRow(props: AutocompleteOptionRowProps) {
  const {children, disabled, selected, tabIndex} = props
  return (
    <div
      className={styles.optionRow}
      data-disabled={disabled ? '' : undefined}
      data-selected={selected ? '' : undefined}
      data-testid={props['data-testid']}
      tabIndex={tabIndex}
    >
      {children}
    </div>
  )
}

function DefaultOption(props: {value: string; selected?: boolean; disabled?: boolean}) {
  return (
    <Text
      aria-selected={props.selected}
      as="div"
      className={styles.defaultOption}
      size={1}
      tabIndex={props.selected ? 0 : -1}
    >
      {props.value}
    </Text>
  )
}

function OptionItem(props: {
  children: ReactElement
  id: string
  onSelect: (value: string) => void
  selected: boolean
  value: string
}) {
  const {children, id, onSelect, selected, value} = props
  // Deferred so the click finishes, and the focus settles, before the popover goes away
  const select = () => setTimeout(() => onSelect(value), 0)

  return (
    <div
      aria-selected={selected}
      id={id}
      onClick={select}
      onKeyDown={(event) => {
        const target = event.currentTarget.firstElementChild
        const handlesEnter =
          target instanceof HTMLButtonElement ||
          (target instanceof HTMLAnchorElement && target.hasAttribute('href'))
        if (event.key === 'Enter' && !handlesEnter) select()
      }}
      role="option"
    >
      {children}
    </div>
  )
}

/**
 * A text input that suggests options as it is typed in. `@sanity/ui` 5 has none, so this is a
 * combobox on its `TextInput`, with a controlled popover for the list: ArrowUp and ArrowDown move
 * through the options, Enter or a click picks one, and Escape closes the list. Any text typed is
 * the value as well, so the options only suggest.
 */
export function VisionAutocomplete<Option extends AutocompleteOption>(
  props: VisionAutocompleteProps<Option> &
    Omit<
      ComponentProps<'input'>,
      | 'aria-activedescendant'
      | 'aria-autocomplete'
      | 'aria-controls'
      | 'aria-expanded'
      | 'autoCapitalize'
      | 'autoComplete'
      | 'autoCorrect'
      | 'children'
      | 'id'
      | 'inputMode'
      | 'onChange'
      | 'popover'
      | 'prefix'
      | 'ref'
      | 'role'
      | 'spellCheck'
      | 'type'
      | 'value'
    > & {ref?: Ref<HTMLInputElement>},
) {
  const {
    customValidity,
    disabled,
    filterOption: filterOptionProp,
    id,
    loading,
    onBlur,
    onChange,
    onFocus,
    onQueryChange,
    openButton,
    options: optionsProp,
    padding = 3,
    popover,
    readOnly,
    ref,
    renderOption: renderOptionProp,
    value: valueProp,
    ...restProps
  } = props
  const {t} = useTranslation(visionLocaleNamespace)

  const [state, dispatch] = useReducer(autocompleteReducer, {
    activeValue: valueProp || null,
    focused: false,
    listFocused: false,
    query: null,
    value: valueProp || null,
  })
  const {activeValue, focused, listFocused, query, value} = state

  // A changed `value` replaces the value shown
  const [prevValueProp, setPrevValueProp] = useState(valueProp)
  if (valueProp !== prevValueProp) {
    setPrevValueProp(valueProp)
    if (valueProp !== undefined && (valueProp || null) !== value) {
      dispatch({type: 'value/change', value: valueProp})
    }
  }

  const renderOption =
    typeof renderOptionProp === 'function'
      ? renderOptionProp
      : (option: Option) => <DefaultOption value={option.value} />
  const filterOption =
    typeof filterOptionProp === 'function'
      ? filterOptionProp
      : (DEFAULT_FILTER_OPTION as (query: string, option: Option) => boolean)

  const rootElementRef = useRef<HTMLDivElement | null>(null)
  const resultsPopoverElementRef = useRef<HTMLDivElement | null>(null)
  const listBoxElementRef = useRef<HTMLDivElement | null>(null)
  const popoverMouseWithinRef = useRef(false)
  const [inputElement, setInputElement] = useState<HTMLInputElement | null>(null)

  useImperativeHandle(ref, () => inputElement as HTMLInputElement, [inputElement])

  const listBoxId = `${id}-listbox`
  const options: Option[] = Array.isArray(optionsProp) ? optionsProp : EMPTY_OPTIONS
  const currentOption =
    value === null ? undefined : options.find((option) => option.value === value)
  // Only when the query or the options change: a `filterOption` may remember what it was asked
  // before, like the text the list opened with
  const filteredOptions = useMemo(
    () => options.filter((option) => !query || filterOption(query, option)),
    [filterOption, options, query],
  )
  const filteredOptionsLen = filteredOptions.length
  const hasListBox = filteredOptionsLen > 0
  const querying = !disabled && query !== null && (Boolean(loading) || focused)
  const deferredQuerying = useDeferredValue(querying)
  const expanded = querying && deferredQuerying
  const popupShown = expanded && hasListBox
  // The option the keys are on, while the list still has it: a filter or new options can remove it
  const activeOption = hasListBox
    ? filteredOptions.find((option) => option.value === activeValue)
    : undefined

  const handleRootBlur = (event: FocusEvent<HTMLDivElement>) => {
    const blurEvent = event
    setTimeout(() => {
      if (popoverMouseWithinRef.current) return
      const elements = [rootElementRef.current, resultsPopoverElementRef.current].filter(
        (element): element is HTMLDivElement => element !== null,
      )
      const focusInside = elements.some(
        (element) =>
          element === document.activeElement ||
          (document.activeElement && element.contains(document.activeElement)),
      )
      if (!focusInside) {
        dispatch({type: 'root/blur'})
        popoverMouseWithinRef.current = false
        onQueryChange?.(null)
        onBlur?.(blurEvent as unknown as FocusEvent<HTMLInputElement>)
      }
    }, 0)
  }

  const handleRootFocus = (event: FocusEvent<HTMLDivElement>) => {
    const focusedElement = event.target instanceof HTMLElement ? event.target : null
    const nextListFocused = listBoxElementRef.current?.contains(focusedElement) || false
    if (nextListFocused !== listFocused) {
      dispatch({type: 'root/setListFocused', listFocused: nextListFocused})
    }
  }

  const handleOptionSelect = (nextValue: string) => {
    if (disabled) return
    dispatch({type: 'value/change', value: nextValue})
    popoverMouseWithinRef.current = false
    onChange?.(nextValue)
    onQueryChange?.(null)
    inputElement?.focus()
  }

  const handleRootKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!filteredOptionsLen) return
      const activeIndex = filteredOptions.findIndex((option) => option.value === activeValue)
      const next = filteredOptions[(activeIndex + 1) % filteredOptionsLen]
      if (next) dispatch({type: 'root/setActiveValue', value: next.value, listFocused: true})
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!filteredOptionsLen) return
      const activeIndex = filteredOptions.findIndex((option) => option.value === activeValue)
      const next =
        filteredOptions[
          activeIndex === -1
            ? filteredOptionsLen - 1
            : (activeIndex - 1 + filteredOptionsLen) % filteredOptionsLen
        ]
      if (next) dispatch({type: 'root/setActiveValue', value: next.value, listFocused: true})
      return
    }
    if (event.key === 'Escape') {
      // An open list takes the key, so that the dialog or popover the input sits in stays open
      if (popupShown) {
        event.preventDefault()
        event.stopPropagation()
      }
      dispatch({type: 'root/escape'})
      popoverMouseWithinRef.current = false
      onQueryChange?.(null)
      inputElement?.focus()
      return
    }
    const target = event.target
    const listElement = listBoxElementRef.current
    if (
      target instanceof Node &&
      (listElement === target || listElement?.contains(target)) &&
      !LISTBOX_IGNORE_KEYS.has(event.key)
    ) {
      inputElement?.focus()
    }
  }

  const dispatchOpen = () => {
    dispatch({type: 'root/open', query: value ? (currentOption?.value ?? value) : ''})
  }

  const handleInputFocus = (event: FocusEvent<HTMLInputElement>) => {
    if (focused) return
    dispatch({type: 'input/focus'})
    onFocus?.(event)
  }

  const handleClear = () => {
    dispatch({type: 'root/clear'})
    onChange?.('')
    onQueryChange?.(null)
    inputElement?.focus()
  }

  useEffect(() => {
    const listElement = listBoxElementRef.current
    if (!popupShown || !listFocused || !listElement || !activeOption) return
    const activeItemElement = listElement.children[filteredOptions.indexOf(activeOption)]
    if (!(activeItemElement instanceof HTMLElement)) return
    if (activeItemElement.contains(document.activeElement)) return
    focusFirstDescendant(activeItemElement)
  }, [activeOption, filteredOptions, listFocused, popupShown])

  const setResultsPopoverElement = useCallback((node: HTMLDivElement | null) => {
    resultsPopoverElementRef.current = node
  }, [])

  useEffect(() => {
    inputElement?.setCustomValidity(customValidity ?? '')
  }, [customValidity, inputElement])

  const showClear = !loading && !disabled && !readOnly && Boolean(value)
  const showOpen = !disabled && !readOnly && Boolean(openButton)

  let inputValue = ''
  if (query !== null) inputValue = query
  else if (value !== null) inputValue = currentOption?.value ?? value

  const content =
    filteredOptions.length === 0 ? null : (
      // The list sits in a popover, which is not part of the field, so the surface and text
      // tokens are set on it
      <div
        className={styles.results}
        onKeyDown={(event) => {
          if (event.key === 'Tab' && listFocused) inputElement?.focus()
        }}
        tabIndex={-1}
      >
        <div
          aria-multiselectable={false}
          className={styles.resultsList}
          id={listBoxId}
          ref={listBoxElementRef}
          role="listbox"
        >
          {filteredOptions.map((option) => {
            const active =
              activeValue === null ? currentOption === option : option.value === activeValue
            return (
              <OptionItem
                id={optionId(id, option.value)}
                key={option.value}
                onSelect={handleOptionSelect}
                selected={active}
                value={option.value}
              >
                {cloneElement(renderOption(option) as ReactElement<Record<string, unknown>>, {
                  disabled: loading,
                  selected: active,
                  tabIndex: listFocused && active ? 0 : -1,
                })}
              </OptionItem>
            )
          })}
        </div>
      </div>
    )

  const endSlots = (loading ? 1 : 0) + (showClear ? 1 : 0) + (showOpen ? 1 : 0)
  const fieldStyle = {'--autocomplete-end-slots': endSlots} as CSSProperties

  return (
    <div
      className={styles.autocomplete}
      onBlur={handleRootBlur}
      onFocus={handleRootFocus}
      onKeyDown={handleRootKeyDown}
      ref={rootElementRef}
    >
      <div className={styles.field} style={fieldStyle}>
        <TextInput
          {...restProps}
          aria-activedescendant={
            popupShown && activeOption ? optionId(id, activeOption.value) : undefined
          }
          aria-autocomplete="list"
          aria-controls={popupShown && hasListBox ? listBoxId : undefined}
          aria-expanded={popupShown}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          className={cx(styles.input, endSlots > 0 && styles.inputWithEndSlots)}
          density={padding >= 3 ? 'loose' : 'regular'}
          disabled={disabled}
          hasError={Boolean(customValidity)}
          id={id}
          inputMode="search"
          onChange={(event) => {
            const nextQuery = event.currentTarget.value
            dispatch({type: 'input/change', query: nextQuery})
            onQueryChange?.(nextQuery)
          }}
          onFocus={handleInputFocus}
          readOnly={readOnly}
          ref={setInputElement}
          role="combobox"
          spellCheck={false}
          value={inputValue}
        />
        {endSlots > 0 && (
          <span className={styles.endAdornments}>
            {loading && <Spinner />}
            {showClear && (
              <IconButton
                aria-label={t('vision.autocomplete.clear')}
                icon={CloseIcon}
                level="tertiary"
                onClick={handleClear}
                onFocus={() => dispatch({type: 'input/focus'})}
              />
            )}
            {showOpen && (
              <IconButton
                aria-hidden={querying}
                aria-label={t('vision.autocomplete.open')}
                disabled={querying}
                icon={ChevronDownIcon}
                level="tertiary"
                onClick={() => {
                  dispatchOpen()
                  requestAnimationFrame(() => inputElement?.focus())
                }}
              />
            )}
          </span>
        )}
      </div>
      {filteredOptionsLen > 0 && (
        <VisionPopover
          className={cx(themeStyles.themeTokens, popover?.className)}
          constrainSize={popover?.constrainSize ?? true}
          content={content}
          matchReferenceWidth={popover?.matchReferenceWidth ?? true}
          onMouseEnter={() => {
            popoverMouseWithinRef.current = true
          }}
          onMouseLeave={() => {
            popoverMouseWithinRef.current = false
          }}
          open={expanded}
          placement={popover?.placement ?? 'bottom-start'}
          ref={setResultsPopoverElement}
          referenceElement={inputElement}
        />
      )}
    </div>
  )
}
