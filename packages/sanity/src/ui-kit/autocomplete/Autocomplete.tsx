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
  useImperativeHandle,
  useReducer,
  useRef,
  useState,
} from 'react'

import {useTranslation} from '../../core/i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../core/i18n/localeNamespaces'
import {Button} from '../controls/button/Button'
import {ControlText} from '../controls/internal/ControlText'
import {inputPadding} from '../controls/internal/inputMetrics.css'
import {renderIcon} from '../controls/internal/renderIcon'
import {popupPortal} from '../layer/Portal.css'
import {menuItem, menuItemText} from '../menu/MenuItem.css'
import {PopupLayer, usePopoverParts} from '../menu/MenuPopover'
import {selectableTone} from '../menu/selectableTone.css'
import {baseValue, propsOf} from '../menu/utils'
import {useKeepOutsideVisible} from '../overlays/useKeepOutsideVisible'
import {
  flexChildDefs,
  marginDefs,
  overflowDefs,
  paddingDefs,
  resolveProps,
  shapeDefs,
  sizeDefs,
} from '../props'
import {
  autocompleteAffix,
  autocompleteButtonBox,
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
import {autocompleteFontSize} from './autocompleteFontSize.css'
import {autocompleteReducer, type AutocompleteState} from './autocompleteReducer'
import {type AutocompleteProps, type BaseAutocompleteOption} from './types'

const EMPTY_ARRAY: never[] = []

const DEFAULT_RENDER_VALUE = (value: string, option?: BaseAutocompleteOption) =>
  option ? option.value : value

const DEFAULT_FILTER_OPTION = (query: string, option: BaseAutocompleteOption) =>
  option.value.toLowerCase().indexOf(query.toLowerCase()) > -1

/** Takes no part in the open state: the autocomplete decides when the popup is open */
function keepOpenState(
  _open: boolean,
  details: {cancel: () => void; allowPropagation: () => void},
) {
  details.cancel()
  details.allowPropagation()
}

type Scale = number | readonly number[]

/** A responsive value with its `null` and `undefined` entries replaced by the entry before them */
function fillScale(
  scale: number | readonly (number | null | undefined)[],
  fallback: number,
): Scale {
  if (typeof scale === 'number') return scale
  const filled: number[] = []
  for (const value of scale) filled.push(value ?? filled.at(-1) ?? fallback)
  return filled
}

function mapScale(scale: Scale, fn: (value: number) => number): Scale {
  return typeof scale === 'number' ? fn(scale) : scale.map(fn)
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
  fontSize: Scale
  id?: string
  padding: Scale
  selected?: boolean
}) {
  const {children, disabled, fontSize, id, padding, selected} = props
  const box = propsOf({padding, radius: 2}, {...paddingDefs, ...shapeDefs})
  return (
    <div
      className={clsx(menuItem, autocompleteDefaultOption, selectableTone.default, box.className)}
      id={id}
      data-as="button"
      data-disabled={disabled ? '' : undefined}
      data-selected={selected ? '' : undefined}
      data-tone="default"
      data-ui="Card"
      style={box.style}
    >
      <span className={menuItemText}>
        <ControlText size={fontSize} textOverflow="ellipsis" weight="regular">
          {children}
        </ControlText>
      </span>
    </div>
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

  const {t} = useTranslation(studioLocaleNamespace)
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

  const fontSize = fillScale(fontSizeProp, 2)
  const padding = fillScale(paddingProp, 3)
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

  const handleInputRef = useCallback((element: HTMLInputElement | null) => {
    inputElementRef.current = element
    setInputElement(element)
  }, [])

  // As in v4, the caller's ref gets the input once the input has been committed and rendered with,
  // not during the commit that mounts it: a mount effect of the caller that focuses the input finds
  // none, and the field's own `autoFocus` is what focuses it on mount
  useImperativeHandle(forwardedRef, () => inputElement as HTMLInputElement, [inputElement])

  const listBoxId = `${id}-listbox`
  const options: Option[] = Array.isArray(optionsProp) ? optionsProp : EMPTY_ARRAY
  const currentOption = value === null ? undefined : options.find((o) => o.value === value)
  const filteredOptions = options.filter((option) => !query || filterOption(query, option))
  const querying = !disabled && query !== null && (loading || focused)
  const deferredQuerying = useDeferredValue(querying)
  const expanded = querying && deferredQuerying
  const listOpen =
    expanded && !popover?.disabled && (renderPopover !== undefined || filteredOptions.length > 0)

  // v4's autocomplete never hid the page behind its results from assistive technology
  useKeepOutsideVisible(expanded, resultsPopoverElementRef, inputElementRef)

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

  const handleValueChange = (
    nextOption: Option | null,
    details: {reason: string; cancel: () => void; allowPropagation: () => void},
  ) => {
    // Base UI clears the value on Escape while the list is closed. The query is what Escape
    // drops, and the key goes on to whatever is around the field.
    if (details.reason === 'escape-key') {
      details.cancel()
      details.allowPropagation()
      return
    }
    if (nextOption) handleOptionSelect(nextOption.value)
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
      // With the list open Escape closes the list and stops here, so that a dialog or popover
      // around the field stays open. With the list closed it goes on to them, as in v4.
      if (listOpen) {
        event.stopPropagation()
        event.nativeEvent.stopPropagation()
      }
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
    onFocus?.(event)
    if (focused) return
    dispatch({type: 'input/focus'})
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
    {anchor: popover?.referenceElement ?? fieldElement, open: expanded},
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
                render={<li />}
                value={option}
              >
                {/* Base UI owns the `li`'s id, so v4's option id goes on the rendered option */}
                {cloneElement(renderOption(option) as ReactElement<Record<string, unknown>>, {
                  disabled: loading,
                  id: `${id}-option-${option.value}`,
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
  } else if (content && !popoverParts.disabled && !popoverParts.isWaitingForContainer) {
    results = (
      <Combobox.Portal className={popupPortal} container={popoverParts.portalContainer}>
        <PopupLayer theme={popoverParts.theme} zOffset={popoverParts.zOffset}>
          {(zIndex) => (
            <Combobox.Positioner
              anchor={popoverParts.anchorElement ?? fieldElement}
              {...popoverParts.positioner}
              style={{...popoverParts.positioner.style, zIndex}}
            >
              <Combobox.Popup
                {...popoverParts.popup}
                data-ui={popoverParts.popup['data-ui'] ?? 'AutoComplete__popover'}
                onMouseEnter={(event) => {
                  handlePopoverMouseEnter()
                  popover?.onMouseEnter?.(event)
                }}
                onMouseLeave={(event) => {
                  handlePopoverMouseLeave()
                  popover?.onMouseLeave?.(event)
                }}
                ref={resultsPopoverElementRef}
              >
                {content}
              </Combobox.Popup>
            </Combobox.Positioner>
          )}
        </PopupLayer>
      </Combobox.Portal>
    )
  }

  // The padding is the input's and its icons', not the field's: the buttons at the end of the field sit
  // in boxes of their own that reach its edge, so a padded field would be taller than its input. The
  // input's is `padding - ascender` above and `padding - descender` below, as in a text field
  const field = resolveProps(
    {className, fontSize, padding, radius, style},
    {...shapeDefs, fontSize: autocompleteFontSize, padding: inputPadding},
  )
  const leadingPadding = propsOf({paddingLeft: padding}, paddingDefs)
  const trailingPadding = propsOf({paddingRight: padding}, paddingDefs)
  const boxPadding = propsOf({padding: mapScale(padding, boxPaddingOf)}, paddingDefs)
  const buttonPadding = mapScale(padding, buttonPaddingOf)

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
        onValueChange={handleValueChange}
        open={expanded}
        readOnly={readOnly}
        value={currentOption ?? null}
      >
        <div
          className={clsx(autocompleteField, field.className)}
          data-border={border ? 'true' : 'false'}
          data-disabled={disabled ? '' : undefined}
          data-invalid={customValidity ? '' : undefined}
          data-readonly={readOnly ? '' : undefined}
          data-size={Array.isArray(fontSize) ? fontSize.join(',') : fontSize}
          data-ui="TextInput"
          ref={setFieldElement}
          style={field.style}
        >
          {prefix && (
            <span
              className={clsx(autocompleteAffix, leadingPadding.className)}
              style={leadingPadding.style}
            >
              {prefix}
            </span>
          )}
          {icon && (
            <span
              className={clsx(autocompleteIcon, leadingPadding.className)}
              style={leadingPadding.style}
            >
              <ControlText size={fontSize}>{renderIcon(icon)}</ControlText>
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
            <span
              className={clsx(autocompleteIcon, trailingPadding.className)}
              style={trailingPadding.style}
            >
              <ControlText size={fontSize}>
                <SpinnerIcon className={autocompleteSpinner} />
              </ControlText>
            </span>
          )}
          {showClearButton && (
            <span
              className={clsx(autocompleteAffix, autocompleteButtonBox, boxPadding.className)}
              style={boxPadding.style}
            >
              <Button
                aria-label={t('ui-kit.autocomplete.clear-button.aria-label', {
                  defaultValue: 'Clear',
                })}
                fontSize={fontSize}
                icon={CloseIcon}
                mode="bleed"
                onClick={handleClearButtonClick}
                onFocus={() => dispatch({type: 'input/focus'})}
                padding={buttonPadding}
                radius={2}
              />
            </span>
          )}
          {(suffix || showOpenButton) && (
            <span
              className={clsx(autocompleteAffix, suffix && trailingPadding.className)}
              style={suffix ? trailingPadding.style : undefined}
            >
              {suffix}
              {!suffix && showOpenButton && (
                <span
                  aria-hidden={querying}
                  className={clsx(autocompleteButtonBox, boxPadding.className)}
                  style={boxPadding.style}
                >
                  <Button
                    aria-label={t('ui-kit.autocomplete.open-button.aria-label', {
                      defaultValue: 'Open',
                    })}
                    fontSize={fontSize}
                    icon={ChevronDownIcon}
                    mode="bleed"
                    padding={buttonPadding}
                    radius={2}
                    {...openButtonProps}
                    disabled={querying}
                    onClick={handleOpenClick}
                  />
                </span>
              )}
            </span>
          )}
        </div>
        {popoverParts.inline}
        {results}
      </Combobox.Root>
    </div>
  )
}
