import {defineEvent} from '@sanity/telemetry'

/**
 * @internal
 */
export const InlineChangesSwitchedOn = defineEvent({
  name: 'Inline Changes Switched On',
  version: 1,
  description: 'User switched on display of inline changes',
})

/**
 * @internal
 */
export const InlineChangesSwitchedOff = defineEvent({
  name: 'Inline Changes Switched Off',
  version: 1,
  description: 'User switched off display of inline changes',
})
