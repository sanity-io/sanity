import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import * as stylex from '@stylexjs/stylex'
import {
  Autocomplete as UiAutocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteTrigger,
} from '@ui-sdk/react/autocomplete'
import {type ElementType, type HTMLProps, type ReactNode, useRef, useState} from 'react'

import {fieldStyles} from '../interactive/fieldStyles'
import {renderIcon, stateStyles} from '../interactive/helpers'
import {
  fontSizeStyles,
  gapStyles,
  paddingStyles,
  type Radius,
  radiusStyles,
  type Responsive,
} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {sx} from '../sx'

const styles = stylex.create({
  content: {
    boxSizing: 'border-box',
    maxHeight: 'min(var(--available-height, 320px), 320px)',
    minWidth: 'var(--anchor-width, 0)',
    padding: primitives['--sanity-space-1'],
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
export interface AutocompleteProps<Option extends BaseAutocompleteOption = BaseAutocompleteOption> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: stylex.StyleXStyles
  border?: boolean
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
  /** @beta */
  openButton?: boolean | {'aria-label'?: string}
  /** @beta */
  openOnFocus?: boolean
  options?: Option[]
  padding?: Responsive<number>
  prefix?: ReactNode
  radius?: Responsive<Radius>
  renderOption?: (option: Option) => React.JSX.Element
  renderValue?: (value: string, option?: Option) => string
  suffix?: ReactNode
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

/**
 * Same props as v4's `Autocomplete` (`options`, `renderOption`, `renderValue`, `value`, `onChange`,
 * `onQueryChange`, `filterOption`), on the UI SDK `Autocomplete`. The `listBox`, `popover`,
 * `renderPopover` and `relatedElements` props have no equivalent: the suggestions are a top layer
 * popup the UI SDK positions itself.
 */
export function Autocomplete<Option extends BaseAutocompleteOption>(
  props: AutocompleteProps<Option> & AutocompleteInputProps,
) {
  const {
    border = true,
    className,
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
    prefix,
    radius = 2,
    readOnly,
    renderOption,
    renderValue = identity,
    style,
    suffix,
    value = '',
    xstyle,
    ...inputProps
  } = props

  const [query, setQuery] = useState<string | null>(null)
  const highlighted = useRef<string | null>(null)

  const selectedOption = options.find((option) => option.value === value)
  const shownValue = value ? renderValue(value, selectedOption) : ''
  const text = query ?? shownValue
  const filtered =
    query === null || query === ''
      ? options
      : options.filter((option) => filterOption(query, option))
  const invalid = Boolean(customValidity)

  const updateQuery = (next: string | null) => {
    setQuery(next)
    onQueryChange?.(next)
  }

  const handleValueChange = (nextText: string, details: {reason: string}) => {
    if (details.reason === 'item-press') {
      const option =
        options.find((candidate) => candidate.value === highlighted.current) ??
        options.find((candidate) => renderValue(candidate.value, candidate) === nextText)
      if (!option) return
      updateQuery(null)
      onChange?.(option.value)
      onSelect?.(option.value)
      return
    }
    if (details.reason === 'input-change' || details.reason === 'clear-press') {
      updateQuery(nextText)
      if (nextText === '') onChange?.('')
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

  return (
    <UiAutocomplete
      disabled={disabled}
      filter={false}
      onHighlight={(next) => {
        highlighted.current = next
      }}
      onValueChange={handleValueChange}
      openOnFocus={openOnFocus}
      readOnly={readOnly}
      status={loading ? 'loading' : 'idle'}
      value={text}
    >
      <div {...sx([fieldStyles.root, xstyle], className, style)} data-ui="Autocomplete">
        {prefix ? <span {...sx(fieldStyles.affix)}>{prefix}</span> : null}
        <div {...fieldClassName}>
          {icon ? <span {...sx(fieldStyles.slot)}>{renderIcon(icon)}</span> : null}
          <AutocompleteInput
            {...inputProps}
            {...sx(fieldStyles.input)}
            aria-invalid={invalid || undefined}
            id={id}
          />
          {openButton ? (
            <AutocompleteTrigger
              {...sx(styles.trigger)}
              aria-label={openButtonProps?.['aria-label']}
            >
              <ChevronDownIcon />
            </AutocompleteTrigger>
          ) : null}
        </div>
        {suffix ? <span {...sx(fieldStyles.affix)}>{suffix}</span> : null}
      </div>
      <AutocompleteContent
        {...sx([shared.popupSurface, shared.surfaceVars, shared.popupMotion, styles.content])}
      >
        <AutocompleteList>
          {filtered.map((option) => (
            <AutocompleteItem
              key={option.value}
              label={renderValue(option.value, option)}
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
      </AutocompleteContent>
    </UiAutocomplete>
  )
}
