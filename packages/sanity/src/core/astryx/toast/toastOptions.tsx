import {type ToastContentRenderProps, type ToastOptions} from '@astryxdesign/core/Toast'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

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

/**
 * The parameters of `useStudioToast().push`, the same as v4's `useToast().push` takes.
 *
 * @internal
 */
export interface StudioToastParams {
  /**
   * Identifies the toast. Pushing a toast with the id of a visible one updates it in place. When
   * omitted a unique id is generated.
   */
  id?: string
  /**
   * `error` renders an Astryx error toast, every other status (and none) an info toast: Astryx
   * toasts have only the two types.
   */
  status?: 'error' | 'warning' | 'success' | 'info'
  /** The heading of the toast. */
  title?: ReactNode
  /** The text under the title. */
  description?: ReactNode
  /** Shows a button that dismisses the toast. Without it the toast only closes on its timer. */
  closable?: boolean
  /**
   * How long the toast stays, in ms. `Infinity` keeps it until it is closed. `0.01` removes the
   * toast with the given `id` instead of showing one.
   *
   * @defaultValue `5000`
   */
  duration?: number
}

/** The value v4's toast treats as "remove this toast now". */
export const DISMISS_DURATION = 0.01

/** The longest duration that still counts as a timer, as in v4 (24 days). */
const MAX_DURATION = 20736e5

/** @internal */
export const DEFAULT_DURATION = 5000

/** The text of a toast: its title and description, one above the other. */
export function StudioToastBody({
  title,
  description,
}: {
  title?: ReactNode
  description?: ReactNode
}) {
  return (
    <span {...stylex.props(styles.body)}>
      {title ? <span {...stylex.props(styles.title)}>{title}</span> : null}
      {description ? <span {...stylex.props(styles.description)}>{description}</span> : null}
    </span>
  )
}

function renderWithoutCloseButton({body, endContent}: ToastContentRenderProps): ReactNode {
  return (
    <>
      {body}
      {endContent}
    </>
  )
}

/** Resolves the effective duration: `0` and `undefined` fall back to the default, as in v4. */
export function getDuration(params: Pick<StudioToastParams, 'duration'>): number {
  return params.duration || DEFAULT_DURATION
}

/**
 * Maps v4 toast parameters to Astryx toast options.
 *
 * - `status: 'error'` is an `error` toast, every other status an `info` toast.
 * - `id` is the `uniqueID`, so a second push with it overwrites the first in place.
 * - A finite `duration` auto-hides the toast. v4 auto-hid every status, so errors do too, whereas
 *   Astryx's own default keeps errors until dismissed.
 * - Without `closable` the toast has no close button, which Astryx always draws, so its content is
 *   rendered by hand.
 *
 * @internal
 */
export function toToastOptions(
  params: StudioToastParams,
  id: string,
  onHide: () => void,
): ToastOptions {
  const duration = getDuration(params)
  const isAutoHide = Number.isFinite(duration) && duration < MAX_DURATION

  return {
    body: <StudioToastBody title={params.title} description={params.description} />,
    type: params.status === 'error' ? 'error' : 'info',
    isAutoHide,
    ...(isAutoHide ? {autoHideDuration: duration} : {}),
    uniqueID: id,
    collisionBehavior: 'overwrite',
    onHide,
    ...(params.closable ? {} : {renderContent: renderWithoutCloseButton}),
  }
}
