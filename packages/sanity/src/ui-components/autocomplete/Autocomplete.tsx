import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CloseIcon} from '@sanity/icons/Close'
import {Box, type BoxProps, Icon, IconButton, Spinner, Text, TextInput} from '@sanity/ui'
import {clsx} from 'clsx'
import {
  type ComponentProps,
  type CSSProperties,
  type ElementType,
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
  useReducer,
  useRef,
  useState,
} from 'react'

import {focusFirstDescendant} from '../hooks/focus'
import {Popover, type PopoverProps} from '../popover/Popover'
import {
  autocomplete,
  defaultOption,
  endAdornments,
  field,
  input,
  inputWithEndSlots,
  inputWithIcon,
  results,
  resultsList,
  startAdornment,
} from './Autocomplete.css'

/** @internal */
export interface BaseAutocompleteOption {
  value: string
}

/** @internal */
export type AutocompleteOpenButtonProps = Omit<ComponentProps<'button'>, 'ref' | 'children'>

/** @internal */
export interface AutocompleteProps<Option extends BaseAutocompleteOption = BaseAutocompleteOption> {
  border?: boolean
  customValidity?: string
  filterOption?: (query: string, option: Option) => boolean
  /** No effect on the text size: a field's text size follows its `padding`. */
  fontSize?: number | number[]
  icon?: ElementType | ReactNode
  id: string
  listBox?: BoxProps
  loading?: boolean
  onChange?: (value: string) => void
  onQueryChange?: (query: string | null) => void
  onSelect?: (value: string) => void
  openButton?: boolean | AutocompleteOpenButtonProps
  openOnFocus?: boolean
  /** The options to render. */
  options?: Option[]
  /** 3 or more gives the field the loose density of `@sanity/ui` 5, less the regular one. */
  padding?: number | number[]
  popover?: Omit<PopoverProps, 'content' | 'open' | 'children' | 'referenceElement'> & {
    'className'?: string
    'data-testid'?: string
  }
  prefix?: ReactNode
  /** No effect: a field has the radius of `@sanity/ui` 5. */
  radius?: number | number[]
  relatedElements?: HTMLElement[]
  /** The callback function for rendering each option. */
  renderOption?: (option: Option) => JSX.Element
  renderPopover?: (
    props: {
      content: JSX.Element | null
      hidden: boolean
      inputElement: HTMLInputElement | null
      onMouseEnter: () => void
      onMouseLeave: () => void
    },
    ref: Ref<HTMLDivElement>,
  ) => ReactNode
  renderValue?: (value: string, option?: Option) => string
  suffix?: ReactNode
  /**
   * The current value. A changed `value` replaces the value shown and drops a pending query,
   * unless it equals the value shown (a parent echoing `onChange`). A selection or clear shows
   * until `value` changes, and changing `value` to `undefined` keeps the value shown.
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

const POPOVER_FALLBACK_PLACEMENTS: PopoverProps['fallbackPlacements'] = [
  'bottom-start',
  'top-start',
]

const EMPTY_OPTIONS: never[] = []

const DEFAULT_RENDER_VALUE = (value: string, option?: BaseAutocompleteOption) =>
  option ? option.value : value

const DEFAULT_FILTER_OPTION = (query: string, option: BaseAutocompleteOption) =>
  option.value.toLowerCase().includes(query.toLowerCase())

const OPEN_LABEL = 'Open'
const CLEAR_LABEL = 'Clear'
const TERTIARY = 'tertiary'

/** An id for an option: a value may have spaces, which an id reference cannot. */
function optionId(id: string, value: string): string {
  return `${id}-option-${value.replaceAll(/\s+/g, '_')}`
}
const POPOVER_PLACEMENT = 'bottom-start'

function firstOf(value: number | number[] | undefined, fallback: number): number {
  return (Array.isArray(value) ? value[0] : value) ?? fallback
}

function DefaultOption(props: {value: string; selected?: boolean; disabled?: boolean}) {
  return (
    <Text
      as="div"
      className={defaultOption}
      size={1}
      aria-selected={props.selected}
      tabIndex={props.selected ? 0 : -1}
    >
      {props.value}
    </Text>
  )
}

type RenderPopoverArgs = Parameters<NonNullable<AutocompleteProps['renderPopover']>>[0]

function RenderPopover(
  props: RenderPopoverArgs & {
    popoverRef: Ref<HTMLDivElement>
    renderPopover: NonNullable<AutocompleteProps['renderPopover']>
  },
) {
  const {popoverRef, renderPopover, ...args} = props
  return renderPopover(args, popoverRef)
}

function AutocompleteOptionItem(props: {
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
      data-ui="AutocompleteOption"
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
 * The Autocomplete component is typically used for search components. It consists of a text input
 * for writing a query, and properties for rendering suggestions. `@sanity/ui` 5 has none, so this
 * is the v4 component on a v5 `TextInput` and the local `Popover`.
 *
 * @internal
 */
export function Autocomplete<Option extends BaseAutocompleteOption>(
  props: AutocompleteProps<Option> &
    Omit<
      ComponentProps<'input'>,
      | 'aria-activedescendant'
      | 'aria-autocomplete'
      | 'aria-controls'
      | 'aria-expanded'
      | 'aria-owns'
      | 'as'
      | 'autoCapitalize'
      | 'autoComplete'
      | 'autoCorrect'
      | 'id'
      | 'inputMode'
      | 'onChange'
      | 'onSelect'
      | 'popover'
      | 'prefix'
      | 'role'
      | 'spellCheck'
      | 'type'
      | 'value'
      | 'ref'
      | 'children'
    > & {ref?: Ref<HTMLInputElement>},
) {
  const {
    border: _border,
    customValidity,
    disabled,
    filterOption: filterOptionProp,
    fontSize: _fontSize,
    icon,
    id,
    listBox,
    loading,
    onBlur,
    onChange,
    onFocus,
    onQueryChange,
    onSelect,
    openButton,
    openOnFocus,
    options: optionsProp,
    padding = 3,
    popover,
    prefix,
    radius: _radius,
    readOnly,
    ref,
    relatedElements,
    renderOption: renderOptionProp,
    renderPopover,
    renderValue = DEFAULT_RENDER_VALUE,
    suffix,
    value: valueProp,
    ...restProps
  } = props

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
  const filteredOptions = options.filter((option) => !query || filterOption(query, option))
  const filteredOptionsLen = filteredOptions.length
  const hasListBox = filteredOptionsLen > 0
  const querying = !disabled && query !== null && (Boolean(loading) || focused)
  const deferredQuerying = useDeferredValue(querying)
  const expanded = querying && deferredQuerying
  // A popover given by `renderPopover` shows whatever the caller draws, such as a message when
  // there are no results; the built-in one only shows a list of options
  const popupShown = expanded && (renderPopover !== undefined || hasListBox)
  // The option the keys are on, while the list still has it: a filter or new options can remove it
  const activeOption = hasListBox
    ? filteredOptions.find((option) => option.value === activeValue)
    : undefined

  const handleRootBlur = (event: FocusEvent<HTMLDivElement>) => {
    const blurEvent = event
    setTimeout(() => {
      if (popoverMouseWithinRef.current) return
      const elements = (relatedElements ?? []).concat(
        rootElementRef.current ? [rootElementRef.current] : [],
        resultsPopoverElementRef.current ? [resultsPopoverElementRef.current] : [],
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
    onSelect?.(nextValue)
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
    dispatch({type: 'root/open', query: value ? renderValue(value, currentOption) : ''})
  }

  const handleInputFocus = (event: FocusEvent<HTMLInputElement>) => {
    if (focused) return
    dispatch({type: 'input/focus'})
    onFocus?.(event)
    if (openOnFocus) dispatchOpen()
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

  const openButtonProps = typeof openButton === 'object' ? openButton : undefined
  const showClear = !loading && !disabled && !readOnly && Boolean(value)
  const showOpen = !disabled && !readOnly && Boolean(openButton)

  let inputValue = ''
  if (query !== null) inputValue = query
  else if (value !== null) inputValue = renderValue(value, currentOption)

  const content = (() => {
    if (filteredOptions.length === 0) return null
    return (
      <Box
        data-ui="AutoComplete__results"
        {...listBox}
        className={clsx(results, listBox?.className)}
        onKeyDown={(event) => {
          if (event.key === 'Tab' && listFocused) inputElement?.focus()
        }}
        tabIndex={-1}
      >
        <div
          aria-multiselectable={false}
          className={resultsList}
          data-ui="AutoComplete__resultsList"
          id={listBoxId}
          ref={listBoxElementRef}
          role="listbox"
        >
          {filteredOptions.map((option) => {
            const active =
              activeValue === null ? currentOption === option : option.value === activeValue
            return (
              <AutocompleteOptionItem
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
              </AutocompleteOptionItem>
            )
          })}
        </div>
      </Box>
    )
  })()

  const handlePopoverMouseEnter = () => {
    popoverMouseWithinRef.current = true
  }
  const handlePopoverMouseLeave = () => {
    popoverMouseWithinRef.current = false
  }

  let resultsPopover: ReactNode = null
  if (renderPopover) {
    resultsPopover = (
      <RenderPopover
        content={content}
        hidden={!expanded}
        inputElement={inputElement}
        onMouseEnter={handlePopoverMouseEnter}
        onMouseLeave={handlePopoverMouseLeave}
        popoverRef={setResultsPopoverElement}
        renderPopover={renderPopover}
      />
    )
  } else if (filteredOptionsLen > 0) {
    resultsPopover = (
      <Popover
        constrainSize
        content={content}
        fallbackPlacements={POPOVER_FALLBACK_PLACEMENTS}
        matchReferenceWidth
        onMouseEnter={handlePopoverMouseEnter}
        onMouseLeave={handlePopoverMouseLeave}
        open={expanded}
        overflow="auto"
        padding={0}
        placement={POPOVER_PLACEMENT}
        ref={setResultsPopoverElement}
        referenceElement={inputElement}
        {...popover}
      />
    )
  }

  const endSlots = (loading ? 1 : 0) + (showClear ? 1 : 0) + (showOpen ? 1 : 0) + (suffix ? 1 : 0)
  const fieldStyle = {'--autocomplete-end-slots': endSlots} as CSSProperties

  return (
    <div
      className={autocomplete}
      data-ui="Autocomplete"
      onBlur={handleRootBlur}
      onFocus={handleRootFocus}
      onKeyDown={handleRootKeyDown}
      ref={rootElementRef}
    >
      <div className={field} style={fieldStyle}>
        {(icon || prefix) && (
          <span className={startAdornment}>
            {prefix}
            {icon && <Icon icon={icon as ComponentProps<typeof Icon>['icon']} size={1} />}
          </span>
        )}
        <TextInput
          {...restProps}
          aria-activedescendant={
            popupShown && activeOption ? optionId(id, activeOption.value) : undefined
          }
          aria-controls={popupShown && hasListBox ? listBoxId : undefined}
          aria-autocomplete="list"
          aria-expanded={popupShown}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          className={clsx(input, icon && inputWithIcon, endSlots > 0 && inputWithEndSlots)}
          density={firstOf(padding, 3) >= 3 ? 'loose' : 'regular'}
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
          <span className={endAdornments}>
            {loading && <Spinner />}
            {showClear && (
              <IconButton
                aria-label={CLEAR_LABEL}
                icon={CloseIcon}
                level={TERTIARY}
                onClick={handleClear}
                onFocus={() => dispatch({type: 'input/focus'})}
              />
            )}
            {showOpen && (
              <IconButton
                aria-hidden={querying}
                level={TERTIARY}
                {...openButtonProps}
                aria-label={OPEN_LABEL}
                disabled={querying}
                icon={ChevronDownIcon}
                onClick={(event) => {
                  dispatchOpen()
                  openButtonProps?.onClick?.(event)
                  requestAnimationFrame(() => inputElement?.focus())
                }}
              />
            )}
            {suffix}
          </span>
        )}
      </div>
      {resultsPopover}
    </div>
  )
}
