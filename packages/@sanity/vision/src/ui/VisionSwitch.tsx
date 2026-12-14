import {Switch, type SwitchProps} from '@astryxdesign/core/Switch'
import {useCallback} from 'react'

/**
 * Astryx's `Switch`, with the test id on the checkbox itself: `Switch` puts the attributes it is
 * given on the label around the checkbox, and a test, or a script, that finds a switch by its id
 * wants the control that is checked and focused.
 */
export function VisionSwitch({
  testId,
  onInputId,
  ...props
}: Omit<SwitchProps, 'data-testid'> & {
  testId?: string
  /** Called with the id of the checkbox, for a `<label htmlFor>` outside the switch. */
  onInputId?: (id: string | undefined) => void
}) {
  const setInput = useCallback(
    (input: HTMLInputElement | null) => {
      if (input && testId) input.dataset.testid = testId
      onInputId?.(input?.id || undefined)
    },
    [onInputId, testId],
  )
  return <Switch {...props} ref={setInput} />
}
