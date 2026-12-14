import {startTransition, useEffect, useState} from 'react'

import {type StudioToastParams, useStudioToast} from '../astryx/toast/useStudioToast'

/**
 * Workaround to support conditional toast (e.g. a toast that is visible as long as a condition holds true)
 * @hidden
 * @internal
 */
export function useConditionalToast(
  params: StudioToastParams & {id: string; enabled?: boolean; delay?: number},
) {
  const toast = useStudioToast()

  const [enabledAt, setEnabledAt] = useState<Date | undefined>()
  useEffect(() => {
    startTransition(() =>
      setEnabledAt((current) => (params.enabled ? current || new Date() : undefined)),
    )
  }, [params.enabled])

  const now = useCurrentTime(1000, Boolean(params.enabled))
  const enabled =
    enabledAt && params.enabled && now.getTime() - enabledAt.getTime() > (params?.delay ?? 0)

  // oxlint-disable-next-line consistent-return
  useEffect(() => {
    if (enabled) {
      toast.push({...params, duration: Infinity})
      return () => {
        toast.push({
          ...params,
          // Note: `useStudioToast` treats a duration of 0.01 as "remove the toast with this id"
          duration: 0.01,
        })
      }
    }
  }, [params, toast, enabled])
}

function useCurrentTime(updateIntervalMs: number, enabled: boolean): Date {
  const [currentTime, setCurrentTime] = useState(() => new Date())
  useEffect(() => {
    if (!enabled) return undefined
    const intervalId = setInterval(() => {
      startTransition(() => setCurrentTime(new Date()))
    }, updateIntervalMs)
    return () => clearInterval(intervalId)
  }, [updateIntervalMs, enabled])
  return currentTime
}
