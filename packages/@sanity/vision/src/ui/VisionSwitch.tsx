import {Switch, type SwitchProps} from '@astryxdesign/core/Switch'
import {useCallback} from 'react'

/**
 * Astryx's `Switch`, with the test id on the checkbox itself: `Switch` puts the attributes it is
 * given on the label around the checkbox, and a test, or a script, that finds a switch by its id
 * wants the control that is checked and focused.
 */
export function VisionSwitch({
  testId,
  ...props
}: Omit<SwitchProps, 'data-testid'> & {testId?: string}) {
  const setTestId = useCallback(
    (input: HTMLInputElement | null) => {
      if (input && testId) input.dataset.testid = testId
    },
    [testId],
  )
  return <Switch {...props} ref={setTestId} />
}
