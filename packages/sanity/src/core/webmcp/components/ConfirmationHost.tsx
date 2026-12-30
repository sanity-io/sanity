import {useSyncObservable} from 'react-rx'

import {type ConfirmationController} from '../types'
import {ConfirmationDialog} from './ConfirmationDialog'

interface ConfirmationHostProps {
  confirmation: ConfirmationController
}

/**
 * Shows the pending confirmation as a dialog.
 *
 * @internal
 */
export const ConfirmationHost = ({confirmation}: ConfirmationHostProps) => {
  const pending = useSyncObservable(confirmation.pending$, null)

  return pending && <ConfirmationDialog key={pending.id} confirmation={pending} />
}
