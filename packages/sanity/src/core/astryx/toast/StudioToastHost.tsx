import {useToast} from '@astryxdesign/core/Toast'
import {useEffect} from 'react'

import {registerToastHost} from './toastBridge'

/**
 * Renders nothing: it gives the Astryx toast function, which needs the Astryx layer root it sits
 * under, to `useStudioToast`. Loaded lazily by `StudioAstryxRoot`, so it is the only place that
 * pulls in the Astryx toast implementation.
 *
 * @internal
 */
export default function StudioToastHost() {
  const showToast = useToast()

  useEffect(() => {
    registerToastHost(showToast)
    return () => registerToastHost(null)
  }, [showToast])

  return null
}
