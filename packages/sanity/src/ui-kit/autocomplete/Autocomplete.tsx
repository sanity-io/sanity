import {Combobox} from '@base-ui/react/combobox'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CloseIcon} from '@sanity/icons/Close'
import {SpinnerIcon} from '@sanity/icons/Spinner'
import {clsx} from 'clsx'
import {
  cloneElement,
  type FocusEvent,
  type HTMLProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type Ref,
  useCallback,
  useDeferredValue,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react'

import {LayerProvider, useLayer} from '../layer'
import {menuItem, menuItemEllipsis, menuItemText} from '../menu/MenuItem.css'
import {usePopoverParts} from '../menu/MenuPopover'
import {selectableTone} from '../menu/selectableTone.css'
import {text as textStyle} from '../menu/text.css'
import {baseValue, propsClassName, renderIcon, setRef} from '../menu/utils'
import {
  flexChildDefs,
  gapDefs,
  marginDefs,
  overflowDefs,
  paddingDefs,
  resolveProps,
  shapeDefs,
  sizeDefs,
} from '../props'
import {tabTone} from '../tabs/tabTone.css'
import {
  autocompleteAffix,
  autocompleteButton,
  autocompleteDefaultOption,
  autocompleteField,
  autocompleteIcon,
  autocompleteInput,
  autocompleteList,
  autocompleteOption,
  autocompleteResults,
  autocompleteRoot,
  autocompleteSpinner,
} from './Autocomplete.css'
import {autocompleteReducer, type AutocompleteState} from './autocompleteReducer'
import {type AutocompleteProps, type BaseAutocompleteOption} from './types'

const EMPTY_ARRAY: never[] = []

const DEFAULT_RENDER_VALUE = (value: string, option?: BaseAutocompleteOption) =>
  option ? option.value : value

const DEFAULT_FILTER_OPTION = (query: string, option: BaseAutocompleteOption) =>
  option.value.toLowerCase().indexOf(query.toLowerCase()) > -1

const noop = () => {}

/** Takes no part in the open state: the autocomplete decides when the popup is open */
function keepOpenState(
  _open: boolean,
  details: {cancel: () => void; allowPropagation: () => void},
) {
  details.cancel()
  details.allowPropagation()
}

/** The padding around an icon button, and the padding of the button, as for the `padding` of the field */
function boxPaddingOf(padding: number): number {
  return padding === 0 ? 0 : padding === 1 || padding === 2 ? 1 : padding - 2
}

function buttonPaddingOf(padding: number): number {
  return Math.max(padding - 1, 0)
}

function DefaultOption(props: {
  children: string
  disabled?: boolean
  fontSize: number
  padding: number | readonly (number | null | undefined)[]
  selected?: boolean
}) {
  const {children, disabled, fontSize, padding, selected} = props
  return (
    <div
      className={clsx(
        menuItem,
        autocompleteDefaultOption,
        selectableTone.default,
        propsClassName({padding}, paddingDefs),
        propsClassName({radius: 2}, shapeDefs),
      )}
      data-as="button"
      data-disabled={disabled ? '' : undefined}
      data-selected={selected ? '' : undefined}
      data-tone="default"
      data-ui="Card"
    >
      <span className={clsx(textStyle, menuItemText)} data-size={fontSize}>
        <span className={menuItemEllipsis}>{children}</span>
      </span>
    </div>
  )
}

function AutocompletePositioner(props: {
  anchor: HTMLElement | null
  children: ReactElement
  positioner: ReturnType<typeof usePopoverParts>['positioner']
}) {
  const {anchor, children, positioner} = props
  const {zIndex} = useLayer()

  return (
    <Combobox.Positioner anchor={anchor} {...positioner} style={{zIndex}}>
      {children}
    </Combobox.Positioner>
  )
}

function RenderPopover(props: {
  content: React.JSX.Element | null
  hidden: boolean
  inputElement: HTMLInputElement | null
  onMouseEnter: () => void
  onMouseLeave: () => void
  renderPopover: NonNullable<AutocompleteProps['renderPopover']>
  resultsPopoverElementRef: Ref<HTMLDivElement>
}) {
  const {renderPopover, resultsPopoverElementRef, ...popoverProps} = props
  return renderPopover(popoverProps, resultsPopoverElementRef)
}

/**
 * The text field with suggestions: a query goes in, options come up, and one is chosen. The input
 * and the options follow the WAI-ARIA combobox pattern (the focus stays in the input, ArrowUp and
 * ArrowDown highlight an option, Enter chooses it, Escape drops the query). The state of the
 * query and of the value is `@sanity/ui` v4's, the combobox is Base UI's.
 *
 * @public
 */
export function Autocomplete<Option extends BaseAutocompleteOption>(
  props: AutocompleteProps<Option> &
    Omit<
      HTMLProps<HTMLInputElement>,
      | 'aria-activedescendant'
      | 'aria-autocomplete'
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
      | keyof AutocompleteProps
    >,
) {
  const {
    border = true,
    className,
    customValidity,
    disabled,
    filterOption: filterOptionProp,
    fontSize: fontSizeProp = 2,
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
    padding: paddingProp = 3,
    popover,
    prefix,
    radius = 2,
    readOnly,
    ref: forwardedRef,
    relatedElements,
    renderOption: renderOptionProp,
    renderPopover,
    renderValue = DEFAULT_RENDER_VALUE,
    style,
    suffix,
    value: valueProp,
    ...restProps
  } = props

  const [state, dispatch] = useReducer(autocompleteReducer, undefined, (): AutocompleteState => ({
    activeValue: valueProp || null,
    focused: false,
    query: null,
    value: valueProp || null,
  }))
  const {activeValue, focused, query, value} = state
  const [prevValueProp, setPrevValueProp] = useState(valueProp)

  // A changed `value` prop replaces the value shown, unless it only echoes what was chosen
  if (valueProp !== prevValueProp) {
    setPrevValueProp(valueProp)
    if (valueProp !== undefined && (valueProp || null) !== value) {
      dispatch({type: 'value/change', value: valueProp})
    }
  }

  const fontSize = baseValue(fontSizeProp) ?? 2
  const padding = baseValue(paddingProp) ?? 3
  const filterOption =
    typeof filterOptionProp === 'function' ? filterOptionProp : DEFAULT_FILTER_OPTION
  const renderOption =
    typeof renderOptionProp === 'function'
      ? renderOptionProp
      : (option: Option) => (
          <DefaultOption fontSize={fontSize} padding={padding}>
            {option.value}
          </DefaultOption>
        )

  const rootElementRef = useRef<HTMLDivElement | null>(null)
  const resultsPopoverElementRef = useRef<HTMLDivElement | null>(null)
  const inputElementRef = useRef<HTMLInputElement | null>(null)
  const popoverMouseWithinRef = useRef(false)
  const disabledRef = useRef(disabled)
  const [inputElement, setInputElement] = useState<HTMLInputElement | null>(null)
  const [fieldElement, setFieldElement] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    disabledRef.current = disabled
  })

  const handleInputRef = useCallback(
    (element: HTMLInputElement | null) => {
      inputElementRef.current = element
      setInputElement(element)
      setRef(forwardedRef, element)
    },
    [forwardedRef],
  )

  const listBoxId = `${id}-listbox`
  const options: Option[] = Array.isArray(optionsProp) ? optionsProp : EMPTY_ARRAY
  const currentOption = value === null ? undefined : options.find((o) => o.value === value)
  const filteredOptions = options.filter((option) => !query || filterOption(query, option))
  const querying = !disabled && query !== null && (loading || focused)
  const deferredQuerying = useDeferredValue(querying)
  const expanded = querying && deferredQuerying

  useEffect(() => {
    inputElement?.setCustomValidity(customValidity ?? '')
  }, [customValidity, inputElement])

  const handleRootBlur = (event: FocusEvent<HTMLDivElement>) => {
    setTimeout(() => {
      if (popoverMouseWithinRef.current) return
      const elements = (relatedElements || []).concat(
        rootElementRef.current ? [rootElementRef.current] : [],
        resultsPopoverElementRef.current ? [resultsPopoverElementRef.current] : [],
      )
      const activeElement = document.activeElement
      const focusInside =
        activeElement !== null &&
        elements.some((e) => e === activeElement || e.contains(activeElement))
      if (!focusInside) {
        dispatch({type: 'root/blur'})
        popoverMouseWithinRef.current = false
        onQueryChange?.(null)
        onBlur?.(event as unknown as FocusEvent<HTMLInputElement>)
      }
    }, 0)
  }

  const handleOptionSelect = (nextValue: string) => {
    if (disabledRef.current) return
    dispatch({type: 'value/change', value: nextValue})
    popoverMouseWithinRef.current = false
    onSelect?.(nextValue)
    onChange?.(nextValue)
    onQueryChange?.(null)
    inputElementRef.current?.focus()
  }

  const handleRootKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      dispatch({type: 'root/escape'})
      popoverMouseWithinRef.current = false
      onQueryChange?.(null)
      inputElementRef.current?.focus()
    }
  }

  const handleInputValueChange = (
    nextQuery: string,
    details: {reason: string; cancel: () => void},
  ) => {
    if (details.reason !== 'input-change' && details.reason !== 'input-clear') return
    dispatch({type: 'input/change', query: nextQuery})
    onQueryChange?.(nextQuery)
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

  const handleClearButtonClick = () => {
    dispatch({type: 'root/clear'})
    onChange?.('')
    onQueryChange?.(null)
    inputElementRef.current?.focus()
  }

  const openButtonProps = typeof openButton === 'object' ? openButton : undefined
  const handleOpenClick = (event: MouseEvent<HTMLButtonElement>) => {
    dispatchOpen()
    openButtonProps?.onClick?.(event)
    requestAnimationFrame(() => inputElementRef.current?.focus())
  }

  let inputValue = ''
  if (query !== null) inputValue = query
  else if (value !== null) inputValue = renderValue(value, currentOption)

  const showClearButton = !loading && !disabled && !readOnly && value !== null && inputValue !== ''
  const showOpenButton = !disabled && !readOnly && Boolean(openButton)

  const popoverParts = usePopoverParts(
    {
      constrainSize: true,
      matchReferenceWidth: true,
      overflow: 'auto',
      placement: 'bottom-start',
      radius: baseValue(radius),
      ...popover,
    },
    'bottom-start',
  )

  const {
    padding: listBoxPadding = 1,
    className: listBoxClassName,
    style: listBoxStyle,
    ...listBoxRest
  } = listBox ?? {}
  const listBoxDefs = {
    ...flexChildDefs,
    ...marginDefs,
    ...overflowDefs,
    ...paddingDefs,
    ...sizeDefs,
  }
  const listBoxProps = resolveProps(
    {...listBoxRest, padding: listBoxPadding, className: listBoxClassName, style: listBoxStyle},
    listBoxDefs,
  )

  const content =
    filteredOptions.length === 0 ? null : (
      <div
        data-ui="AutoComplete__results"
        {...listBoxProps.rest}
        className={clsx(autocompleteResults, listBoxProps.className)}
        style={listBoxProps.style}
        tabIndex={-1}
      >
        <Combobox.List
          aria-multiselectable={false}
          className={autocompleteList}
          data-ui="AutoComplete__resultsList"
          id={listBoxId}
          render={<ul />}
        >
          {(option: Option) => {
            const active =
              activeValue === null ? option.value === value : option.value === activeValue
            return (
              <Combobox.Item
                className={autocompleteOption}
                disabled={loading}
                key={option.value}
                onClick={() => handleOptionSelect(option.value)}
                render={<li />}
                value={option}
              >
                {cloneElement(renderOption(option) as ReactElement<Record<string, unknown>>, {
                  disabled: loading,
                  selected: active,
                  tabIndex: -1,
                })}
              </Combobox.Item>
            )
          }}
        </Combobox.List>
      </div>
    )

  const handlePopoverMouseEnter = () => {
    popoverMouseWithinRef.current = true
  }
  const handlePopoverMouseLeave = () => {
    popoverMouseWithinRef.current = false
  }

  let results = null
  if (renderPopover) {
    results = (
      <RenderPopover
        content={content}
        hidden={!expanded}
        inputElement={inputElement}
        onMouseEnter={handlePopoverMouseEnter}
        onMouseLeave={handlePopoverMouseLeave}
        renderPopover={renderPopover as NonNullable<AutocompleteProps['renderPopover']>}
        resultsPopoverElementRef={resultsPopoverElementRef}
      />
    )
  } else if (content && !popoverParts.disabled) {
    results = (
      <Combobox.Portal container={popoverParts.portalContainer}>
        <LayerProvider zOffset={popoverParts.zOffset}>
          <AutocompletePositioner
            anchor={popoverParts.anchorElement ?? fieldElement}
            positioner={popoverParts.positioner}
          >
            <Combobox.Popup
              {...popoverParts.popup}
              data-ui={popoverParts.popup['data-ui'] ?? 'AutoComplete__popover'}
              onMouseEnter={handlePopoverMouseEnter}
              onMouseLeave={handlePopoverMouseLeave}
              ref={resultsPopoverElementRef}
            >
              {content}
            </Combobox.Popup>
          </AutocompletePositioner>
        </LayerProvider>
      </Combobox.Portal>
    )
  }

  const paddingClassName = propsClassName({padding}, paddingDefs)
  const gapClassName = propsClassName({gap: padding}, gapDefs)
  const boxPaddingClassName = propsClassName({padding: boxPaddingOf(padding)}, paddingDefs)
  const buttonPaddingClassName = propsClassName({padding: buttonPaddingOf(padding)}, paddingDefs)
  const field = resolveProps({radius, className, style}, shapeDefs)

  return (
    <div
      className={autocompleteRoot}
      data-ui="Autocomplete"
      onBlur={handleRootBlur}
      onKeyDown={handleRootKeyDown}
      ref={rootElementRef}
    >
      <Combobox.Root
        disabled={disabled}
        filteredItems={filteredOptions}
        highlightItemOnHover={false}
        inline={Boolean(renderPopover)}
        inputValue={inputValue}
        isItemEqualToValue={(a: Option, b: Option) => a.value === b.value}
        itemToStringLabel={(option: Option) => renderValue(option.value, option)}
        itemToStringValue={(option: Option) => option.value}
        items={options}
        modal={false}
        onInputValueChange={handleInputValueChange}
        onItemHighlighted={(option: Option | undefined) =>
          dispatch({type: 'root/setActiveValue', value: option ? option.value : null})
        }
        onOpenChange={keepOpenState}
        onValueChange={noop}
        open={expanded}
        readOnly={readOnly}
        value={currentOption ?? null}
      >
        <div
          className={clsx(autocompleteField, paddingClassName, gapClassName, field.className)}
          data-border={border ? 'true' : 'false'}
          data-disabled={disabled ? '' : undefined}
          data-invalid={customValidity ? '' : undefined}
          data-readonly={readOnly ? '' : undefined}
          data-size={fontSize}
          data-ui="TextInput"
          ref={setFieldElement}
          style={field.style}
        >
          {prefix && <span className={autocompleteAffix}>{prefix}</span>}
          {icon && (
            <span className={clsx(textStyle, autocompleteIcon)} data-size={fontSize}>
              {renderIcon(icon)}
            </span>
          )}
          <Combobox.Input
            aria-owns={listBoxId}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            data-ui="AutocompleteInput"
            inputMode="search"
            spellCheck={false}
            {...restProps}
            className={autocompleteInput}
            id={id}
            onFocus={handleInputFocus}
            ref={handleInputRef}
          />
          {loading && (
            <span className={clsx(textStyle, autocompleteIcon)} data-size={fontSize}>
              <SpinnerIcon className={autocompleteSpinner} />
            </span>
          )}
          {showClearButton && (
            <span className={clsx(autocompleteAffix, boxPaddingClassName)}>
              <button
                // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- the label `@sanity/ui` v4 gave the button, kept as it was
                aria-label="Clear"
                className={clsx(
                  autocompleteButton,
                  tabTone.default,
                  buttonPaddingClassName,
                  propsClassName({radius: 2}, shapeDefs),
                )}
                data-ui="Button"
                onClick={handleClearButtonClick}
                onFocus={() => dispatch({type: 'input/focus'})}
                type="button"
              >
                <span className={clsx(textStyle, autocompleteIcon)} data-size={fontSize}>
                  <CloseIcon />
                </span>
              </button>
            </span>
          )}
          {(suffix || showOpenButton) && (
            <span className={autocompleteAffix}>
              {suffix}
              {!suffix && showOpenButton && (
                <span aria-hidden={querying} className={boxPaddingClassName}>
                  <button
                    // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- the label `@sanity/ui` v4 gave the button, kept as it was
                    aria-label="Open"
                    {...openButtonProps}
                    className={clsx(
                      autocompleteButton,
                      tabTone.default,
                      buttonPaddingClassName,
                      propsClassName({radius: 2}, shapeDefs),
                      openButtonProps?.className,
                    )}
                    data-disabled={querying ? '' : undefined}
                    data-ui="Button"
                    disabled={querying}
                    onClick={handleOpenClick}
                    type="button"
                  >
                    <span className={clsx(textStyle, autocompleteIcon)} data-size={fontSize}>
                      <ChevronDownIcon />
                    </span>
                  </button>
                </span>
              )}
            </span>
          )}
        </div>
        {results}
      </Combobox.Root>
    </div>
  )
}
