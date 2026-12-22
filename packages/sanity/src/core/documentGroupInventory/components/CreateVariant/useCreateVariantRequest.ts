import {useEffect, useRef} from 'react'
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
 * requester can clear its request. A request still open when the inventory unmounts (Manage
 * versions closed) is answered then, with `onAbandon` (or `onClose` when it is not given), so it
 * does not open the form again the next time the inventory opens.
 *
 * @internal
 */
export function useCreateVariantRequest({
  variantCreationRef,
  variantId,
  onClose,
  onAbandon,
}: {
  variantCreationRef: ActorRefFromLogic<typeof variantCreationMachine>
  /** The requested variant, or `undefined` when nothing is requested. */
  variantId: string | undefined
  onClose: (() => void) | undefined
  /** Called instead of `onClose` for a request still open when the inventory unmounts. */
  onAbandon?: () => void
}): void {
  const callbacks = useRef({onClose, onAbandon})
  useEffect(() => {
    callbacks.current = {onClose, onAbandon}
  })
  const pending = useRef(false)
  const abandonTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    // A cleanup followed straight away by a new run (StrictMode, a hidden Activity shown again)
    // is not an unmount: the request is still open
    clearTimeout(abandonTimer.current)
    const subscription = variantCreationRef.on('createVariant.requestAnswered', () => {
      pending.current = false
      callbacks.current.onClose?.()
    })
    return () => {
      subscription.unsubscribe()
      if (!pending.current) return
      abandonTimer.current = setTimeout(() => {
        if (!pending.current) return
        pending.current = false
        const answer = callbacks.current.onAbandon ?? callbacks.current.onClose
        answer?.()
      }, 0)
    }
  }, [variantCreationRef])

  useEffect(() => {
    if (typeof variantId === 'undefined') return
    pending.current = true
    variantCreationRef.send({type: 'createVariant.request', variantId})
  }, [variantId, variantCreationRef])
}
