import {Icon} from '@astryxdesign/core/Icon'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties, type KeyboardEvent, useId, useMemo, useState} from 'react'

import {Popover} from '../../../../ui-components/popover/Popover'
import {NativeTextField} from '../../../form/inputs/common/nativeControls'
import {type ConditionSuggestionOption, filterConditionOption} from './conditionSuggestions'

const styles = stylex.create({
  root: {
    position: 'relative',
  },
  openButton: {
    appearance: 'none',
    position: 'absolute',
    insetBlock: 0,
    insetInlineEnd: primitives['--sanity-space-1'],
    display: 'flex',
    alignItems: 'center',
    margin: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    color: 'var(--card-muted-fg-color)',
    cursor: 'pointer',
  },
  openIcon: {
    width: primitives['--sanity-font-text-1-icon-size'],
    height: primitives['--sanity-font-text-1-icon-size'],
    color: 'inherit',
  },
  list: {
    boxSizing: 'border-box',
    maxHeight: 300,
    padding: primitives['--sanity-space-1'],
    overflowY: 'auto',
  },
  option: {
    boxSizing: 'border-box',
    paddingBlock: primitives['--sanity-space-2'],
    paddingInline: primitives['--sanity-space-3'],
    borderRadius: primitives['--sanity-radius-2'],
    cursor: 'pointer',
    fontSize: primitives['--sanity-font-text-1-font-size'],
    lineHeight: primitives['--sanity-font-text-1-line-height'],
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    backgroundColor: {
      'default': 'transparent',
      ':hover': semantic['--sanity-color-selectable-default-hovered-bg'],
    },
    color: {
      'default': semantic['--sanity-color-selectable-default-enabled-fg'],
      ':hover': semantic['--sanity-color-selectable-default-hovered-fg'],
    },
  },
  optionActive: {
    backgroundColor: semantic['--sanity-color-selectable-default-hovered-bg'],
    color: semantic['--sanity-color-selectable-default-hovered-fg'],
  },
})

// The field is the 13px text size of the other fields in the form, 33px high, with room for the
// open button
const INPUT_STYLE: CSSProperties = {
  fontSize: 'var(--sanity-font-text-1-font-size)',
  lineHeight: 'var(--sanity-font-text-1-line-height)',
  paddingTop: 'calc(var(--sanity-space-3) - var(--sanity-font-text-1-ascender))',
  paddingBottom: 'calc(var(--sanity-space-3) - var(--sanity-font-text-1-descender))',
  paddingRight: 'calc(var(--sanity-space-3) + 21px)',
}

interface ConditionAutocompleteInputProps {
  ariaLabel: string
  autoFocus?: boolean
  customValidity?: string
  /** Id of the error text for this input. Set while the error is shown. */
  describedBy?: string
  invalid?: boolean
  onChange: (value: string) => void
  options: ConditionSuggestionOption[]
  placeholder: string
  testId: string
  value: string
}

/**
 * A text field that suggests the values used by the existing variants. Typing sets the value, so
 * a value that is not suggested is as good as one that is; picking a suggestion replaces it.
 */
export function ConditionAutocompleteInput(
  props: ConditionAutocompleteInputProps,
): React.JSX.Element {
  const {
    ariaLabel,
    autoFocus,
    customValidity,
    describedBy,
    invalid,
    onChange,
    options,
    placeholder,
    testId,
    value,
  } = props
  const id = useId()
  const listboxId = `${id}-listbox`
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null)
  const [open, setOpen] = useState(false)
  // The text the suggestions are filtered by: what was typed, not a value that was merely focused
  const [filter, setFilter] = useState('')
  const [activeIndex, setActiveIndex] = useState(-1)

  const suggestions = useMemo(
    () => options.filter((option) => filterConditionOption(filter, option)),
    [filter, options],
  )
  const expanded = open && suggestions.length > 0
  const activeOption = expanded ? suggestions[activeIndex] : undefined

  const close = () => {
    setOpen(false)
    setActiveIndex(-1)
  }

  const select = (option: ConditionSuggestionOption) => {
    onChange(option.value)
    close()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!expanded) {
        setFilter('')
        setOpen(true)
        setActiveIndex(event.key === 'ArrowDown' ? 0 : suggestions.length - 1)
        return
      }
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((index) => (index + step + suggestions.length) % suggestions.length)
    } else if (event.key === 'Enter' && activeOption) {
      event.preventDefault()
      select(activeOption)
    } else if (event.key === 'Escape' && expanded) {
      // The dialog closes on Escape too, so the first one only closes the list. A native dialog
      // cancels on the default action of the key, which stopping propagation does not prevent
      event.preventDefault()
      event.stopPropagation()
      close()
    }
  }

  return (
    <div {...stylex.props(styles.root)} ref={setRootElement}>
      <NativeTextField
        aria-activedescendant={activeOption ? `${id}-option-${activeIndex}` : undefined}
        aria-autocomplete="list"
        aria-controls={expanded ? listboxId : undefined}
        aria-describedby={describedBy}
        aria-expanded={expanded}
        aria-invalid={invalid ? 'true' : undefined}
        aria-label={ariaLabel}
        autoComplete="off"
        autoFocus={autoFocus}
        customValidity={customValidity}
        data-testid={testId}
        onBlur={close}
        onChange={(event) => {
          const nextValue = event.currentTarget.value
          setFilter(nextValue)
          setOpen(true)
          setActiveIndex(-1)
          onChange(nextValue)
        }}
        onFocus={() => setFilter('')}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        role="combobox"
        style={INPUT_STYLE}
        value={value}
      />
      {options.length > 0 && (
        <button
          {...stylex.props(styles.openButton)}
          aria-hidden="true"
          data-testid={`${testId}-open`}
          tabIndex={-1}
          type="button"
          // The field keeps the focus, as it does for a click on the field itself
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (expanded) {
              close()
            } else {
              setFilter('')
              setOpen(true)
            }
          }}
        >
          <Icon icon={ChevronDownIcon} xstyle={styles.openIcon} />
        </button>
      )}
      <Popover
        content={
          <div {...stylex.props(styles.list)} id={listboxId} role="listbox" aria-label={ariaLabel}>
            {suggestions.map((option, index) => (
              <div
                {...stylex.props(styles.option, index === activeIndex && styles.optionActive)}
                aria-selected={option.value === value}
                id={`${id}-option-${index}`}
                key={option.value}
                // The field keeps the focus, so the list does not close before the click lands
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(option)}
                role="option"
              >
                {option.value}
              </div>
            ))}
          </div>
        }
        matchReferenceWidth
        open={expanded}
        placement="bottom-start"
        referenceElement={rootElement}
      />
    </div>
  )
}
