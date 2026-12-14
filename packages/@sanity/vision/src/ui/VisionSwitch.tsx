import {Switch, type SwitchProps} from '@astryxdesign/core/Switch'
import {type RefObject, useCallback} from 'react'

/**
 * Astryx's `Switch`, with the test id on the checkbox itself: `Switch` puts the attributes it is
 * given on the label around the checkbox, and a test, or a script, that finds a switch by its id
 * wants the control that is checked and focused.
 */
export function VisionSwitch({
  testId,
  inputRef,
  ...props
}: Omit<SwitchProps, 'data-testid'> & {
  testId?: string
  /** The checkbox itself, for text outside the switch that toggles it on click. */
  inputRef?: RefObject<HTMLInputElement | null>
}) {
  const setInput = useCallback(
    (input: HTMLInputElement | null) => {
      if (input && testId) input.dataset.testid = testId
      if (inputRef) inputRef.current = input
    },
    [inputRef, testId],
  )
  return <Switch {...props} ref={setInput} />
}
