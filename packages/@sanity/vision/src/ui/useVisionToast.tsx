import {type ToastContentRenderProps, useToast} from '@astryxdesign/core/Toast'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useMemo} from 'react'

const styles = stylex.create({
  body: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  title: {
    fontWeight: 500,
  },
  description: {
    opacity: 0.8,
  },
})

/** What `useVisionToast().push` takes */
export interface VisionToastParams {
  /**
   * Identifies the toast. Pushing a toast with the id of a visible one updates it in place. A
   * unique id is generated when it is left out.
   */
  id?: string
  /** `error` is an error toast, every other status (and none) an info toast */
  status?: 'error' | 'warning' | 'success' | 'info'
  title?: ReactNode
  description?: ReactNode
  /** Shows a button that closes the toast. Without it the toast only closes on its timer. */
  closable?: boolean
  /** How long the toast stays, in ms. `Infinity` keeps it until it is closed. */
  duration?: number
}

const DEFAULT_DURATION = 5000
/** The longest duration that still counts as a timer (24 days) */
const MAX_DURATION = 20736e5

let nextToastId = 0

function renderWithoutCloseButton({body, endContent}: ToastContentRenderProps): ReactNode {
  return (
    <>
      {body}
      {endContent}
    </>
  )
}

function ToastBody({title, description}: Pick<VisionToastParams, 'description' | 'title'>) {
  return (
    <span {...stylex.props(styles.body)}>
      {title ? <span {...stylex.props(styles.title)}>{title}</span> : null}
      {description ? <span {...stylex.props(styles.description)}>{description}</span> : null}
    </span>
  )
}

/**
 * Shows toasts on Astryx's `useToast`, which needs no provider: the studio's Astryx
 * `LayerProvider` owns the viewport. The returned object is stable across renders.
 */
export function useVisionToast(): {push: (params: VisionToastParams) => string} {
  const showToast = useToast()

  return useMemo(
    () => ({
      push(params) {
        nextToastId += 1
        const id = params.id || String(nextToastId)
        const duration = params.duration || DEFAULT_DURATION
        const isAutoHide = Number.isFinite(duration) && duration < MAX_DURATION

        showToast({
          body: <ToastBody title={params.title} description={params.description} />,
          type: params.status === 'error' ? 'error' : 'info',
          isAutoHide,
          ...(isAutoHide ? {autoHideDuration: duration} : {}),
          uniqueID: id,
          collisionBehavior: 'overwrite',
          // Astryx always draws a close button, so a toast that is not closable renders its
          // content by hand
          ...(params.closable ? {} : {renderContent: renderWithoutCloseButton}),
        })
        return id
      },
    }),
    [showToast],
  )
}
