import {LayerProvider} from '@sanity/ui'
import {Autocomplete} from '@sanity/ui/autocomplete'
import {useCallback, useId, useState} from 'react'

import {useLayer} from '../../../../ui-kit'
import {type ConditionSuggestionOption, filterConditionOption} from './conditionSuggestions'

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
  // The popover of the v4 autocomplete stacks against v4's layers, which know nothing of the kit
  // dialog the form is in. Starting its stack at the dialog's z-index puts it above the dialog.
  const {zIndex} = useLayer()
  const [focused, setFocused] = useState(false)

  const handleQueryChange = useCallback(
    (nextValue: string | null) => {
      // `onChange` fires when an option is selected. Free-text typing is exposed
      // through `onQueryChange`; `null` means the internal query closed.
      if (nextValue !== null) {
        onChange(nextValue)
      }
    },
    [onChange],
  )

  return (
    <LayerProvider zOffset={zIndex}>
      <Autocomplete
        id={id}
        aria-describedby={describedBy}
        aria-invalid={invalid ? 'true' : undefined}
        aria-label={ariaLabel}
        autoFocus={autoFocus}
        customValidity={customValidity}
        data-testid={testId}
        filterOption={filterConditionOption}
        fontSize={1}
        onBlur={() => setFocused(false)}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onQueryChange={handleQueryChange}
        openButton
        options={options}
        placeholder={placeholder}
        value={focused ? undefined : value}
      />
    </LayerProvider>
  )
}
