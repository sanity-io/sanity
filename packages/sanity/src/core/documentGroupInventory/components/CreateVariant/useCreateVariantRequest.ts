import {useEffect} from 'react'
import {type ActorRefFromLogic} from 'xstate'

import {type variantCreationMachine} from '../../machines/variantCreationMachine'

/**
 * Answers a request, from outside the inventory, to create a variant: when `variantId` is set,
 * the Create variant form opens with that variant picked. Add to and Start from keep their own
 * defaults (the current perspective, the nearest version).
 *
 * The machine answers each request once, with `createVariant.requestAnswered`: when the form it
 * opened closes (the variant was created, or the form was cancelled), or straight away when the
 * form cannot open (variant creation is off or read-only). `onClose` is called then, so the
 * requester can clear its request.
 *
 * @internal
 */
export function useCreateVariantRequest({
  variantCreationRef,
  variantId,
  onClose,
}: {
  variantCreationRef: ActorRefFromLogic<typeof variantCreationMachine>
  /** The requested variant, or `undefined` when nothing is requested. */
  variantId: string | undefined
  onClose: (() => void) | undefined
}): void {
  useEffect(() => {
    if (!onClose) return undefined
    const subscription = variantCreationRef.on('createVariant.requestAnswered', onClose)
    return () => subscription.unsubscribe()
  }, [onClose, variantCreationRef])

  useEffect(() => {
    if (typeof variantId === 'undefined') return
    variantCreationRef.send({type: 'createVariant.request', variantId})
  }, [variantId, variantCreationRef])
}
