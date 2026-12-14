import {Toast} from '@base-ui/react/toast'
import {CloseIcon} from '@sanity/icons/Close'
import {clsx} from 'clsx'
import {
  type CSSProperties,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react'

import {usePrefersReducedMotion} from '../hooks/usePrefersReducedMotion'
import {LayerProvider, useLayer} from '../layer'
import {gapDefs, paddingDefs, resolveProps} from '../props'
import {usePortalTheme} from '../theme/portalTheme'
import {tone as toneClass} from '../theme/tones.css'
import {type KitTone} from '../theme/types'
import {
  body,
  closeBox,
  closeButton,
  content,
  description as descriptionClass,
  loadingBar,
  title as titleClass,
  toastBase,
  toastStatus,
  viewport,
} from './Toast.css'
import {DEFAULT_DURATION, type ToastController, type ToastData} from './toastController'
import {type ToastProviderProps} from './ToastProvider'
import {type ToastStatus} from './types'
import {useLegacyToastOffset} from './useLegacyToastOffset'

type ToastItem = Toast.Root.ToastObject<ToastData>

/** Durations from here are treated as "never": no loading bar and no auto-dismiss. */
const MAX_DURATION = 20736e5
/** The slide-in of a toast (`durations.slow`); the countdown starts once it has finished. */
const ENTER_DURATION_MS = 200

/** The card tone each status paints in (`info` is the one v4 calls neutral) */
const STATUS_TONE: Record<ToastStatus | 'default', KitTone> = {
  default: 'default',
  info: 'transparent',
  success: 'positive',
  warning: 'caution',
  error: 'critical',
}

/** Hands the Base UI store to the controller. Rendered before `children`, so it connects first. */
function ToastBridge(props: {controller: ToastController}) {
  const {controller} = props
  const {add, close} = Toast.useToastManager<ToastData>()

  useLayoutEffect(() => controller.connect({add, close}), [add, close, controller])

  return null
}

/**
 * The loading bar, and the timer that closes the toast once it has run out. A toast that is pushed
 * again gets a new `key`, which restarts both.
 */
function ToastCountdown(props: {
  active: boolean
  delay: number
  duration: number
  onElapsed: () => void
}) {
  const {active, delay, duration, onElapsed} = props
  const handleElapsed = useEffectEvent(onElapsed)

  useEffect(() => {
    if (!active) return undefined
    const timeout = setTimeout(() => handleElapsed(), delay + duration)
    return () => clearTimeout(timeout)
  }, [active, delay, duration])

  const style = {
    '--toast-duration': `${duration}ms`,
    '--toast-delay': `${delay}ms`,
  } as CSSProperties

  return <div className={loadingBar} data-ui="ToastLoadingBar" style={style} />
}

function ToastView(props: {toast: ToastItem; onDismiss: (id: string) => void}) {
  const {toast, onDismiss} = props
  const status: ToastStatus | undefined = isToastStatus(toast.type) ? toast.type : undefined
  const tone = STATUS_TONE[status ?? 'default']
  const duration = toast.data?.duration ?? DEFAULT_DURATION
  const closable = toast.data?.closable ?? false
  const hasDuration = Boolean(duration) && Number.isFinite(duration) && duration < MAX_DURATION
  const isEnding = toast.transitionStatus === 'ending'
  const enterDelay = usePrefersReducedMotion() ? 0 : ENTER_DURATION_MS
  const {id, updateKey} = toast

  return (
    <Toast.Root
      className={clsx(toastBase, toneClass[tone], toastStatus[status ?? 'default'])}
      data-has-duration={hasDuration ? '' : undefined}
      data-status={status}
      data-tone={tone}
      data-ui="Toast"
      role={status ? 'alert' : 'status'}
      swipeDirection={[]}
      tabIndex={-1}
      toast={toast}
    >
      <div className={body}>
        <div className={content}>
          <Toast.Title className={titleClass} render={<div />} />
          <Toast.Description className={descriptionClass} render={<div />} />
        </div>
        {closable ? (
          <div className={closeBox}>
            <Toast.Close aria-hidden={false} className={closeButton}>
              <CloseIcon />
            </Toast.Close>
          </div>
        ) : null}
      </div>
      {hasDuration ? (
        <ToastCountdown
          active={!isEnding}
          delay={enterDelay}
          duration={duration}
          key={updateKey}
          onElapsed={() => onDismiss(id)}
        />
      ) : null}
    </Toast.Root>
  )
}

function isToastStatus(value: string | undefined): value is ToastStatus {
  return value === 'info' || value === 'success' || value === 'warning' || value === 'error'
}

type ToastLayoutProps = Omit<ToastProviderProps, 'children' | 'zOffset'>

function ToastList(props: ToastLayoutProps) {
  const {gap = 3, padding = 4, ...paddingProps} = props
  const {toasts, close} = Toast.useToastManager<ToastData>()
  const {zIndex} = useLayer()
  const viewportRef = useRef<HTMLDivElement>(null)
  // The viewport renders where the provider is, which may be outside every `KitProvider`
  const portalTheme = usePortalTheme()

  const resolved = resolveProps(
    {className: viewport, gap, padding, ...paddingProps},
    {
      ...paddingDefs,
      ...gapDefs,
    },
  )

  const stacked = useMemo(
    () => toasts.toSorted((a, b) => (a.data?.order ?? 0) - (b.data?.order ?? 0)),
    [toasts],
  )

  useLegacyToastOffset(viewportRef, stacked.length > 0)

  return (
    <Toast.Viewport
      className={clsx(portalTheme.className, resolved.className)}
      data-ui="ToastProvider"
      {...portalTheme.attributes}
      ref={viewportRef}
      style={{...resolved.style, zIndex}}
    >
      {stacked.map((toast) => (
        <ToastView key={toast.id} onDismiss={close} toast={toast} />
      ))}
    </Toast.Viewport>
  )
}

/**
 * The toasts of a `ToastProvider`, drawn with Base UI's toast. Loaded when the first toast is
 * pushed.
 *
 * @internal
 */
export function ToastRenderer(props: {
  controller: ToastController
  layout: ToastLayoutProps
  zOffset: number | number[]
}) {
  const {controller, layout, zOffset} = props

  return (
    // No auto-dismiss (`timeout`) and no cap on the stack (`limit`) in Base UI: each toast runs its own countdown
    <Toast.Provider limit={Number.POSITIVE_INFINITY} timeout={0}>
      <ToastBridge controller={controller} />
      <LayerProvider zOffset={zOffset}>
        <ToastList {...layout} />
      </LayerProvider>
    </Toast.Provider>
  )
}
