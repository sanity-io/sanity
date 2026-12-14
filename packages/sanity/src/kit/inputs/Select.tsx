import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {SelectIcon} from '@sanity/icons/Select'
import * as stylex from '@stylexjs/stylex'
import {
  Select as UiSelect,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectItemIndicator,
  type SelectProps as UiSelectProps,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select'
import {
  type ChangeEvent,
  Children,
  type ComponentPropsWithRef,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  emitChange,
  mergeRefs,
  stateStyles,
  useCustomValidity,
  useReadOnlyFormInput,
} from '../interactive/helpers'
import {
  fontSizeStyles,
  gapStyles,
  fieldPaddingStyles,
  type Radius,
  radiusStyles,
  type Responsive,
} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {Layer} from '../overlays/Layer'
import {sx} from '../sx'

const styles = stylex.create({
  trigger: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: {
      'default': semantic['--sanity-color-input-default-enabled-bg'],
      ':hover': semantic['--sanity-color-input-default-hovered-bg'],
    },
    borderColor: {
      'default': semantic['--sanity-color-input-default-enabled-border'],
      ':hover': semantic['--sanity-color-input-default-hovered-border'],
    },
    borderStyle: 'solid',
    borderWidth: primitives['--sanity-size-border-width'],
    boxSizing: 'border-box',
    color: semantic['--sanity-color-input-default-enabled-fg'],
    cursor: 'default',
    display: 'flex',
    fontFamily: primitives['--sanity-font-family-sans'],
    fontWeight: primitives['--sanity-font-text-weight-regular'],
    justifyContent: 'space-between',
    margin: 0,
    textAlign: 'start',
    width: '100%',
  },
  triggerMuted: {
    backgroundColor: {
      'default': semantic['--sanity-color-input-default-enabled-muted-bg'],
      ':hover': semantic['--sanity-color-input-default-hovered-muted-bg'],
    },
  },
  triggerDisabled: {
    backgroundColor: semantic['--sanity-color-input-default-disabled-bg'],
    borderColor: semantic['--sanity-color-input-default-disabled-border'],
    color: semantic['--sanity-color-input-default-disabled-fg'],
  },
  triggerReadOnly: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-bg'],
    borderColor: semantic['--sanity-color-input-default-read-only-border'],
  },
  triggerInvalid: {
    backgroundColor: semantic['--sanity-color-input-invalid-enabled-bg'],
    borderColor: semantic['--sanity-color-input-invalid-enabled-border'],
  },
  value: {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  placeholder: {
    color: semantic['--sanity-color-input-default-enabled-placeholder'],
  },
  chevron: {
    color: semantic['--sanity-color-surface-default-icon'],
    display: 'flex',
    flexShrink: 0,
  },
  content: {
    boxSizing: 'border-box',
    minWidth: 'var(--anchor-width, 0)',
    padding: primitives['--sanity-space-1'],
  },
  item: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderRadius: primitives['--sanity-radius-2'],
    boxSizing: 'border-box',
    color: semantic['--sanity-color-bleed-default-enabled-fg'],
    cursor: 'default',
    display: 'flex',
    fontSize: primitives['--sanity-font-text-1-font-size'],
    gap: primitives['--sanity-space-2'],
    justifyContent: 'space-between',
    lineHeight: primitives['--sanity-font-text-1-line-height'],
    padding: primitives['--sanity-space-2'],
  },
  itemHighlighted: {
    backgroundColor: semantic['--sanity-color-bleed-default-hovered-bg'],
    color: semantic['--sanity-color-bleed-default-hovered-fg'],
  },
  itemSelected: {
    backgroundColor: semantic['--sanity-color-bleed-default-selected-bg'],
    color: semantic['--sanity-color-bleed-default-selected-fg'],
  },
  itemDisabled: {
    color: semantic['--sanity-color-bleed-default-disabled-fg'],
  },
  groupLabel: {
    color: semantic['--sanity-color-surface-default-muted-fg'],
    fontSize: primitives['--sanity-font-text-0-font-size'],
    fontWeight: primitives['--sanity-font-text-weight-medium'],
    lineHeight: primitives['--sanity-font-text-0-line-height'],
    padding: primitives['--sanity-space-2'],
    textTransform: 'uppercase',
  },
  indicator: {
    display: 'flex',
  },
  contents: {
    display: 'contents',
  },
})

/** @public */
export interface SelectProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'as' | 'onChange' | 'value' | 'defaultValue' | 'type' | 'children'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: stylex.StyleXStyles
  autoComplete?: string
  children?: ReactNode
  customValidity?: string
  defaultValue?: string | number
  disabled?: boolean
  fontSize?: Responsive<number>
  gap?: Responsive<number>
  /** The muted input background, as in v4. */
  muted?: boolean
  name?: string
  /** `currentTarget` is the hidden native `<select>`, so `.value` and `.name` read as in v4. */
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void
  padding?: Responsive<number>
  radius?: Responsive<Radius>
  readOnly?: boolean
  required?: boolean
  value?: string | number
}

interface SelectOption {
  disabled?: boolean
  label: string
  value: string
}

type SelectEntry =
  | SelectOption
  | {type: 'group'; disabled?: boolean; items: SelectOption[]; label: string}

function textOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement<{children?: ReactNode}>(node)) return textOf(node.props.children)
  return ''
}

function toOption(element: ReactElement<ComponentPropsWithRef<'option'>>): SelectOption {
  const label = textOf(element.props.children)
  return {
    disabled: element.props.disabled,
    label,
    value: element.props.value === undefined ? label : String(element.props.value),
  }
}

/** Reads the `<option>` and `<optgroup>` children v4's `Select` took into data for the UI SDK. */
function parseOptions(children: ReactNode, entries: SelectEntry[] = []): SelectEntry[] {
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{children?: ReactNode}>(child)) continue
    if (child.type === Fragment) {
      parseOptions(child.props.children, entries)
    } else if (child.type === 'option') {
      entries.push(toOption(child as ReactElement<ComponentPropsWithRef<'option'>>))
    } else if (child.type === 'optgroup') {
      const group = child as ReactElement<ComponentPropsWithRef<'optgroup'>>
      const items = parseOptions(group.props.children).filter(
        (entry): entry is SelectOption => !('type' in entry),
      )
      entries.push({
        disabled: group.props.disabled,
        items,
        label: group.props.label ?? '',
        type: 'group',
      })
    }
  }
  return entries
}

function renderItem(option: SelectOption, groupDisabled?: boolean) {
  return (
    <SelectItem
      key={option.value}
      value={option.value}
      disabled={option.disabled || groupDisabled}
      {...stateStyles<{highlighted: boolean; selected: boolean; disabled: boolean}>((state) => [
        styles.item,
        state.highlighted && styles.itemHighlighted,
        state.selected && styles.itemSelected,
        state.disabled && styles.itemDisabled,
      ])}
    >
      {option.label}
      <SelectItemIndicator {...sx(styles.indicator)}>
        <CheckmarkIcon />
      </SelectItemIndicator>
    </SelectItem>
  )
}

function noop() {}

function flatOptions(entries: SelectEntry[]): SelectOption[] {
  return entries.flatMap((entry) =>
    'type' in entry
      ? entry.items.map((item) => ({...item, disabled: item.disabled || entry.disabled}))
      : [entry],
  )
}

function renderNativeOption(option: SelectOption) {
  return (
    <option disabled={option.disabled} key={option.value} value={option.value}>
      {option.label}
    </option>
  )
}

/**
 * Same props as v4's `Select`: give it `<option>` and `<optgroup>` children and an `onChange` that
 * reads `event.currentTarget.value`. The UI SDK `Select` (a button and a popup list) is what people
 * see, and a hidden native `<select>` with the same options is what forms see, so, as natively, the
 * first option is the value until another is chosen, it submits under `name`, `required` and
 * `customValidity` set its validity, and `currentTarget` of `onChange` is that `<select>`. As in v4,
 * a read-only select disables that `<select>`: it has no validity and submits nothing, and only the
 * trigger keeps the read-only look. `ref` is the trigger button. `value` and `defaultValue` take
 * numbers, as `<option value={1}>` does.
 * @internal
 */
export function Select(props: SelectProps) {
  const {
    autoComplete,
    children,
    className,
    customValidity,
    defaultValue,
    disabled,
    fontSize = 2,
    form,
    gap = 3,
    muted,
    name,
    onChange,
    padding = 3,
    radius = 2,
    readOnly,
    ref,
    required,
    style,
    value,
    xstyle,
    ...triggerProps
  } = props

  const nativeRef = useRef<HTMLSelectElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const mergedRef = useMemo(() => mergeRefs(ref, triggerRef), [ref])
  const [chosen, setChosen] = useState<string | undefined>()

  const entries = parseOptions(children)
  const options = flatOptions(entries)
  const wanted =
    value !== undefined
      ? String(value)
      : (chosen ?? (defaultValue === undefined ? undefined : String(defaultValue)))
  const current =
    options.find((option) => option.value === wanted) ??
    options.find((option) => !option.disabled) ??
    options[0]
  const currentValue = current?.value ?? null

  useCustomValidity(() => nativeRef.current, customValidity)
  useReadOnlyFormInput(() => nativeRef.current, readOnly)
  const nativeCallbackRef = useMemo(
    () => (node: HTMLSelectElement | null) => {
      nativeRef.current = node
      const element = node?.form
      if (!element) return undefined
      const reset = () => setChosen(undefined)
      element.addEventListener('reset', reset)
      return () => element.removeEventListener('reset', reset)
    },
    [],
  )

  const items: UiSelectProps['items'] = entries.map((entry) =>
    'type' in entry
      ? {
          type: 'group' as const,
          items: entry.items.map(({disabled: itemDisabled, label, value: itemValue}) => ({
            disabled: itemDisabled || entry.disabled,
            label,
            value: itemValue,
          })),
          label: entry.label,
        }
      : entry,
  )
  const invalid = Boolean(customValidity)

  const triggerStyles = stateStyles<{disabled: boolean; readOnly: boolean}>(
    (state) => [
      styles.trigger,
      shared.focusRing,
      muted && styles.triggerMuted,
      state.disabled && styles.triggerDisabled,
      state.readOnly && styles.triggerReadOnly,
      invalid && styles.triggerInvalid,
      fieldPaddingStyles(padding, fontSize),
      radiusStyles(radius),
      fontSizeStyles(fontSize),
      gapStyles(gap),
      xstyle,
    ],
    className,
    style,
  )

  return (
    <UiSelect
      disabled={disabled}
      items={items}
      onValueChange={(next, details) => {
        if (typeof next !== 'string') return
        if (value === undefined) setChosen(next)
        const element = nativeRef.current
        if (element) emitChange(element, {value: next}, details.event, onChange)
      }}
      readOnly={readOnly}
      value={currentValue}
    >
      <SelectTrigger
        data-ui="Select"
        {...triggerProps}
        {...triggerStyles}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        ref={mergedRef}
      >
        <SelectValue {...sx(styles.value)} />
        <span {...sx(styles.chevron)}>
          <SelectIcon />
        </span>
      </SelectTrigger>
      <SelectContent
        {...sx([shared.popupSurface, shared.surfaceVars, shared.popupMotion, styles.content])}
      >
        {(state) => (
          <Layer xstyle={styles.contents} open={state.open}>
            {entries.map((entry, index) =>
              'type' in entry ? (
                <SelectGroup key={`${entry.label}-${index}`}>
                  <SelectGroupLabel {...sx(styles.groupLabel)}>{entry.label}</SelectGroupLabel>
                  {entry.items.map((option) => renderItem(option, entry.disabled))}
                </SelectGroup>
              ) : (
                renderItem(entry)
              ),
            )}
          </Layer>
        )}
      </SelectContent>
      <select
        {...sx(shared.hidden)}
        aria-hidden="true"
        autoComplete={autoComplete}
        disabled={disabled || readOnly}
        form={form}
        name={name}
        onChange={noop}
        onInvalid={() => triggerRef.current?.focus()}
        ref={nativeCallbackRef}
        required={required}
        tabIndex={-1}
        value={currentValue ?? ''}
      >
        {entries.map((entry, index) =>
          'type' in entry ? (
            <optgroup disabled={entry.disabled} key={`${entry.label}-${index}`} label={entry.label}>
              {entry.items.map(renderNativeOption)}
            </optgroup>
          ) : (
            renderNativeOption(entry)
          ),
        )}
      </select>
    </UiSelect>
  )
}
