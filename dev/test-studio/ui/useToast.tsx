import {Text} from '@astryxdesign/core/Text'
import {useToast as useAstryxToast} from '@astryxdesign/core/Toast'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReactNode, useMemo} from 'react'

export interface TestStudioToastParams {
  status?: 'error' | 'warning' | 'success' | 'info'
  title?: ReactNode
  description?: ReactNode
  /** Kept for the callers that set it: Astryx toasts always have a dismiss button. */
  closable?: boolean
  /** How long the toast stays, in ms. */
  duration?: number
}

/**
 * A `{push({status, title, description})}` toast API over Astryx's `useToast`, for the test studio's
 * debug components. `sanity` does not export its own `useStudioToast`, so this is a local one.
 */
export function useToast(): {push: (params: TestStudioToastParams) => void} {
  const showToast = useAstryxToast()
  return useMemo(
    () => ({
      push: ({status, title, description, duration}: TestStudioToastParams) => {
        showToast({
          type: status === 'error' ? 'error' : 'info',
          isAutoHide: duration !== Infinity,
          autoHideDuration: duration === Infinity ? 0 : (duration ?? 5000),
          body: (
            <VStack>
              {title ? <Text weight="medium">{title}</Text> : null}
              {description ? <Text color="secondary">{description}</Text> : null}
            </VStack>
          ),
        })
      },
    }),
    [showToast],
  )
}
