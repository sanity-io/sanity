import {of} from 'rxjs'

import {createNotImplementedError} from '../errors'
import {type ConfirmationController} from '../types'

/**
 * Asks the user to confirm. Rejects every request for now, so nothing runs unconfirmed.
 *
 * @internal
 */
export const createConfirmationController = (): ConfirmationController => ({
  request: () => Promise.reject(createNotImplementedError('Confirmation')),
  pending$: of(null),
})
