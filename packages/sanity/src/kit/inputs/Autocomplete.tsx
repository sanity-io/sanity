import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {
  Autocomplete as UiAutocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteTrigger,
} from '@ui-sdk/react/autocomplete'
import {
  type ElementType,
  type HTMLProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type SyntheticEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {useTranslation} from '../../core/i18n/hooks/useTranslation'
import {fieldStyles} from '../interactive/fieldStyles'
import {mergeRefs, renderIcon, stateStyles} from '../interactive/helpers'
import {
  fieldClearStyles,
  fieldIconStyles,
  fontSizeStyles,
  gapStyles,
  paddingStyles,
  type Radius,
  radiusStyles,
  type Responsive,
} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {Layer} from '../overlays/Layer'
import {useBoundaryPadding} from '../overlays/Popover'
import {sx} from '../sx'
import {type TextInputClearButtonProps} from './TextInput'

const styles = stylex.create({
  popupLayer: {
    display: 'contents',
  },
  content: {
    boxSizing: 'border-box',
    maxHeight: 'min(var(--available-height, 320px), 320px)',
    minWidth: 'var(--anchor-width, 0)',
    padding: primitives['--sanity-space-1'],
  },
  contentMatchWidth: {
    width: 'var(--anchor-width, auto)',
  },
  option: {
    borderRadius: primitives['--sanity-radius-2'],
    boxSizing: 'border-box',
    color: semantic['--sanity-color-bleed-default-enabled-fg'],
    cursor: 'default',
    display: 'block',
  },
  optionHighlighted: {
    backgroundColor: semantic['--sanity-color-bleed-default-hovered-bg'],
    color: semantic['--sanity-color-bleed-default-hovered-fg'],
  },
  optionDisabled: {
    color: semantic['--sanity-color-bleed-default-disabled-fg'],
  },
  trigger: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: {
      'default': 'transparent',
      ':hover': semantic['--sanity-color-ghost-default-hovered-bg'],
    },
    borderRadius: primitives['--sanity-radius-2'],
    borderWidth: 0,
    color: semantic['--sanity-color-surface-default-icon'],
    cursor: 'default',
    display: 'flex',
    flexShrink: 0,
    padding: primitives['--sanity-space-1'],
  },
})

/** @public */
export interface BaseAutocompleteOption {
  value: string
}

/** @public */
export type AutocompleteOpenButtonProps = Omit<
  HTMLProps<HTMLButtonElement>,
  'as' | 'children' | 'ref' | 'type'
>

/** @public */
export interface AutocompletePopupProps<
  Option extends BaseAutocompleteOption = BaseAutocompleteOption,
> {
  /** `true` when there is at least one option to list. */
  hasOptions: boolean
  /** The `listbox` of the options that match the query. Render it where the options should go. */
  list: ReactNode
  loading: boolean
  /** The options that match the query, in the order of the list. */
  options: Option[]
  /** What was typed since the last selection, or `null`. */
  query: string | null
}

/** @public */
export interface AutocompleteProps<Option extends BaseAutocompleteOption = BaseAutocompleteOption> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: stylex.StyleXStyles
  border?: boolean
  /**
   * @beta A button that empties the field, as v4 had. It shows while there is a selected `value`,
   * the field has text and it isn't `loading`, `disabled` or `readOnly`. The press keeps focus in
   * the input and reaches no parent. `onChange('')` and `onQueryChange(null)` report it.
   */
  clearButton?: boolean | TextInputClearButtonProps
  /**
   * Whether emptying the text (by typing) also clears the selected value and runs `onChange('')`.
   * It does by default. v4 only changed the value on a selection or on the clear button, so leave
   * it `false` for a field that must keep its value while its text is edited.
   */
  clearValueWhenEmpty?: boolean
  customValidity?: string
  filterOption?: (query: string, option: Option) => boolean
  fontSize?: Responsive<number>
  gap?: Responsive<number>
  icon?: ElementType | ReactNode
  id: string
  loading?: boolean
  onChange?: (value: string) => void
  onQueryChange?: (query: string | null) => void
  onSelect?: (value: string) => void
  /** @beta The button that opens the list. Its `onClick` runs along with the toggle. */
  openButton?: boolean | AutocompleteOpenButtonProps
  /** @beta */
  openOnFocus?: boolean
  options?: Option[]
  padding?: Responsive<number>
  /**
   * Where the popup is positioned, when not against the field: v4's `renderPopover` positioned its
   * `Popover` against any element.
   */
  popupAnchor?: HTMLElement | null
  /**
   * Keeps the popup clear of the window space this element leaves out above and below it (a pane's
   * sticky header and footer), as `Popover`'s `floatingBoundary` does. v4 gave `renderPopover`'s
   * `Popover` a boundary for the same reason.
   */
  popupBoundary?: HTMLElement | null
  /** As v4's popover `matchReferenceWidth`: the popup is exactly as wide as its anchor. */
  matchReferenceWidth?: boolean
  /** The element of the popup that holds the list, for v4's `renderPopover` content ref. */
  popupRef?: Ref<HTMLDivElement>
  prefix?: ReactNode
  radius?: Responsive<Radius>
  renderOption?: (option: Option) => React.JSX.Element
  /**
   * Replaces what the popup shows, in place of v4's `renderPopover`: put `list` among your own
   * content (a "no results" message, say) and return `null` to leave the popup out, as v4 did with
   * `hidden`, for example while `loading`. The popup surface and its position stay the kit's.
   */
  renderPopup?: (props: AutocompletePopupProps<Option>) => ReactNode
  renderValue?: (value: string, option?: Option) => string
  suffix?: ReactNode
  /** The selected option's `value`. Leave it out and the autocomplete keeps the selection itself. */
  value?: string
}

type AutocompleteInputProps = Omit<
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
  | 'size'
  | 'spellCheck'
  | 'type'
  | 'value'
  | 'width'
>

function identity(value: string) {
  return value
}

function defaultFilter<Option extends BaseAutocompleteOption>(query: string, option: Option) {
  return option.value.toLowerCase().includes(query.toLowerCase())
}

function containPress(event: SyntheticEvent) {
  event.preventDefault()
  event.stopPropagation()
}

/** The clear button, as `TextInput`'s: the press never blurs the input or reaches a parent. */
function ClearButton(props: {
  buttonProps?: TextInputClearButtonProps
  fontSize: Responsive<number>
  input: HTMLInputElement | null
  padding: Responsive<number>
  radius: Responsive<Radius>
}) {
  const {buttonProps, fontSize, input, padding, radius} = props
  const {t} = useTranslation()
  const {className, icon, style, ...rest} = buttonProps ?? {}
  return (
    <AutocompleteClear
      aria-label={t('common.clear-button.aria-label')}
      data-qa="clear-button"
      {...(rest as object)}
      {...sx([fieldStyles.clear, fieldClearStyles(padding, fontSize, radius)], className, style)}
      onClick={(event) => {
        event.stopPropagation()
        input?.focus()
      }}
      onMouseDown={containPress}
    >
      {icon ? renderIcon(icon) : <CloseIcon />}
    </AutocompleteClear>
  )
}

/**
 * Same props as v4's `Autocomplete` (`options`, `renderOption`, `renderValue`, `value`, `onChange`,
 * `onQueryChange`, `filterOption`), on the UI SDK `Autocomplete`. A selection fills the field with
 * the option's `renderValue` text and runs `onChange` and `onSelect` with its `value`, whether
 * `value` is controlled or not. `renderPopover`, `listBox`, `popover` and `relatedElements` have no
 * equivalent: `renderPopup`, `popupAnchor` and `popupRef` shape the popup the UI SDK positions
 * itself in the top layer.
 * @internal
 */
export function Autocomplete<Option extends BaseAutocompleteOption>(
  props: AutocompleteProps<Option> & AutocompleteInputProps,
) {
  const {
    border = true,
    className,
    clearButton,
    clearValueWhenEmpty = true,
    customValidity,
    disabled,
    filterOption = defaultFilter,
    fontSize = 2,
    gap = 3,
    icon,
    id,
    loading,
    onChange,
    onQueryChange,
    onSelect,
    openButton,
    openOnFocus,
    options = [],
    padding = 3,
    popupAnchor,
    popupBoundary,
    matchReferenceWidth,
    popupRef,
    prefix,
    radius = 2,
    readOnly,
    renderOption,
    renderPopup,
    renderValue = identity,
    style,
    suffix,
    value: valueProp,
    xstyle,
    ...inputProps
  } = props

  const [query, setQuery] = useState<string | null>(null)
  const [inputElement, setInputElement] = useState<HTMLInputElement | null>(null)
  const inputRef = useMemo(() => mergeRefs(inputProps.ref, setInputElement), [inputProps.ref])
  const [selected, setSelected] = useState(valueProp ?? '')
  const collisionPadding = useBoundaryPadding(popupBoundary, Boolean(popupBoundary))
  const value = valueProp ?? selected

  const selectedOption = options.find((option) => option.value === value)
  const shownValue = value ? renderValue(value, selectedOption) : ''
  const text = query ?? shownValue
  const filtered =
    query === null || query === ''
      ? options
      : options.filter((option) => filterOption(query, option))
  const invalid = Boolean(customValidity)

  // As `TextInput` does, so the form sees the input as invalid, with this message
  useEffect(() => {
    inputElement?.setCustomValidity(customValidity ?? '')
  }, [customValidity, inputElement])

  // As in v4, a new `value` from the caller replaces what was typed since the last selection, and
  // the last value the caller gave is kept while it passes none, as a field does while focused
  const [seenValue, setSeenValue] = useState(valueProp)
  if (valueProp !== seenValue) {
    setSeenValue(valueProp)
    if (query !== null) setQuery(null)
    if (valueProp !== undefined && valueProp !== selected) setSelected(valueProp)
  }

  const updateQuery = (next: string | null) => {
    setQuery(next)
    onQueryChange?.(next)
  }

  // As in v4, dismissing the popup with Escape or by moving focus away drops what was typed, so the
  // field shows the selected value again and the caller is told the query is gone
  const rootRef = useRef<HTMLDivElement | null>(null)
  const popupElementRef = useRef<HTMLDivElement | null>(null)
  const mergedPopupRef = useMemo(() => mergeRefs(popupRef, popupElementRef), [popupRef])
  const queryRef = useRef(query)
  useEffect(() => {
    queryRef.current = query
  }, [query])
  const dismissQuery = () => {
    if (queryRef.current !== null) updateQuery(null)
  }
  const handleDismissKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') dismissQuery()
  }
  const blurTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const checkFocusAfterBlur = () => {
    blurTimeoutRef.current = undefined
    const active = document.activeElement
    if (
      active &&
      (rootRef.current?.contains(active) || popupElementRef.current?.contains(active))
    ) {
      return
    }
    dismissQuery()
  }
  const checkFocusRef = useRef(checkFocusAfterBlur)
  useEffect(() => {
    checkFocusRef.current = checkFocusAfterBlur
  })
  // A hidden `<Activity>` runs this cleanup too and keeps the state, so a pending check runs now
  // instead of being dropped: the field had already lost focus
  useEffect(
    () => () => {
      if (blurTimeoutRef.current === undefined) return
      clearTimeout(blurTimeoutRef.current)
      checkFocusRef.current()
    },
    [],
  )
  const handleRootBlur = () => {
    // Focus moves after `blur`; check where it landed once it has
    clearTimeout(blurTimeoutRef.current)
    blurTimeoutRef.current = setTimeout(() => checkFocusRef.current(), 0)
  }

  const handleValueChange = (
    nextText: string,
    details: {reason: string; item?: {value: string; label: string}},
  ) => {
    if (details.reason === 'item-press') {
      const picked = details.item?.value
      if (picked === undefined) return
      setSelected(picked)
      updateQuery(null)
      onChange?.(picked)
      onSelect?.(picked)
      return
    }
    if (details.reason === 'clear-press') {
      updateQuery(null)
      setSelected('')
      onChange?.('')
      return
    }
    if (details.reason === 'input-change') {
      updateQuery(nextText)
      if (nextText === '' && clearValueWhenEmpty) {
        setSelected('')
        onChange?.('')
      }
    }
  }

  const fieldClassName = sx([
    fieldStyles.field,
    !border && fieldStyles.fieldBorderless,
    readOnly && fieldStyles.fieldReadOnly,
    disabled && fieldStyles.fieldDisabled,
    invalid && fieldStyles.fieldInvalid,
    paddingStyles(padding),
    radiusStyles(radius),
    fontSizeStyles(fontSize),
    gapStyles(gap),
  ])

  const openButtonProps = typeof openButton === 'object' ? openButton : undefined
  const clearProps = typeof clearButton === 'object' ? clearButton : undefined
  const showClear = Boolean(clearButton) && !loading && !disabled && !readOnly && Boolean(value)

  const list = (
    <AutocompleteList>
      {filtered.map((option) => (
        <AutocompleteItem
          key={option.value}
          id={`${id}-option-${option.value}`}
          label={renderValue(option.value, option) || option.value}
          value={option.value}
          {...stateStyles<{highlighted: boolean; disabled: boolean}>((state) => [
            styles.option,
            state.highlighted && styles.optionHighlighted,
            state.disabled && styles.optionDisabled,
          ])}
        >
          {renderOption ? renderOption(option) : renderValue(option.value, option)}
        </AutocompleteItem>
      ))}
    </AutocompleteList>
  )
  const popup = renderPopup
    ? renderPopup({
        hasOptions: filtered.length > 0,
        list,
        loading: Boolean(loading),
        options: filtered,
        query,
      })
    : list

  return (
    <UiAutocomplete
      disabled={disabled}
      filter={false}
      onValueChange={handleValueChange}
      openOnFocus={openOnFocus}
      readOnly={readOnly}
      status={loading ? 'loading' : 'idle'}
      value={text}
    >
      <div
        {...sx([fieldStyles.root, xstyle], className, style)}
        data-ui="Autocomplete"
        onBlur={handleRootBlur}
        onKeyDownCapture={handleDismissKey}
        ref={rootRef}
      >
        {prefix ? <span {...sx(fieldStyles.affix)}>{prefix}</span> : null}
        <div {...fieldClassName}>
          {icon ? (
            <span {...sx([fieldStyles.slot, fieldIconStyles(fontSize)])}>{renderIcon(icon)}</span>
          ) : null}
          <AutocompleteInput
            {...inputProps}
            {...sx(fieldStyles.input)}
            aria-invalid={invalid || undefined}
            id={id}
            ref={inputRef}
          />
          {showClear ? (
            <ClearButton
              buttonProps={clearProps}
              fontSize={fontSize}
              input={inputElement}
              padding={padding}
              radius={radius}
            />
          ) : null}
          {openButton && !readOnly && !disabled ? (
            <AutocompleteTrigger aria-label="Open" {...openButtonProps} {...sx(styles.trigger)}>
              <ChevronDownIcon />
            </AutocompleteTrigger>
          ) : null}
        </div>
        {suffix ? <span {...sx(fieldStyles.affix)}>{suffix}</span> : null}
      </div>
      {popup === null || popup === undefined || popup === false ? null : (
        <AutocompleteContent
          {...sx([
            shared.popupSurface,
            shared.surfaceVars,
            shared.popupMotion,
            styles.content,
            matchReferenceWidth && styles.contentMatchWidth,
          ])}
          anchor={popupAnchor}
          collisionPadding={popupBoundary ? collisionPadding : undefined}
          onKeyDownCapture={handleDismissKey}
          ref={mergedPopupRef}
        >
          {/* A layer while open, so Escape in the list leaves a popover or dialog around it open */}
          {(state) => (
            <Layer open={state.open} xstyle={styles.popupLayer}>
              {popup}
            </Layer>
          )}
        </AutocompleteContent>
      )}
    </UiAutocomplete>
  )
}
