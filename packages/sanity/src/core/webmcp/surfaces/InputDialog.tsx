import {type Capability} from '../types'

/** @internal */
export interface InputDialogProps {
  capability: Capability
  onSubmit: (input: Record<string, unknown>) => void
  onClose: () => void
}

/**
 * A form for the input of a capability. Renders nothing yet.
 *
 * @internal
 */
export const InputDialog = (_props: InputDialogProps) => null
