import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {
  createToaster,
  Toast as UiToast,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from '@ui-sdk/react/toast'
import {type ReactNode, Suspense, useCallback, use, useEffect, useMemo, useState} from 'react'
import {KitToastContext} from 'sanity/_singletons'

import {useTranslation} from '../../core/i18n/hooks/useTranslation'
import {stateStyles} from '../interactive/helpers'
import {shared} from '../interactive/styles'
import {layoutStyles} from '../primitives/layout'
import {VisuallyHidden} from '../primitives/Link'
import {sx} from '../sx'

const styles = stylex.create({
  // As in v4, only the toasts take the pointer: the region over the page lets clicks through to
  // what is under it, such as the document actions at the bottom right
  region: {
    boxSizing: 'border-box',
    padding: primitives['--sanity-space-3'],
    pointerEvents: 'none',
  },
  toast: {
    pointerEvents: 'auto',
    alignItems: 'flex-start',
    backgroundColor: semantic['--sanity-color-surface-default-bg'],
    borderRadius: primitives['--sanity-radius-3'],
    boxShadow: semantic['--sanity-elevation-3'],
    boxSizing: 'border-box',
    color: semantic['--sanity-color-surface-default-fg'],
    display: 'flex',
    fontFamily: primitives['--sanity-font-family-sans'],
    gap: primitives['--sanity-space-2'],
    maxWidth: 'calc(100vw - 2 * 12px)',
    padding: primitives['--sanity-space-3'],
    width: 400,
  },
  success: {
    backgroundColor: semantic['--sanity-color-surface-positive-bg'],
    color: semantic['--sanity-color-surface-positive-fg'],
  },
  warning: {
    backgroundColor: semantic['--sanity-color-surface-caution-bg'],
    color: semantic['--sanity-color-surface-caution-fg'],
  },
  error: {
    backgroundColor: semantic['--sanity-color-surface-critical-bg'],
    color: semantic['--sanity-color-surface-critical-fg'],
  },
  info: {
    backgroundColor: semantic['--sanity-color-surface-primary-bg'],
    color: semantic['--sanity-color-surface-primary-fg'],
  },
  text: {
    display: 'flex',
    flex: 1,
    flexDirection: 'column',
    gap: primitives['--sanity-space-1'],
    minWidth: 0,
  },
  title: {
    fontSize: primitives['--sanity-font-text-1-font-size'],
    fontWeight: primitives['--sanity-font-text-weight-medium'],
    lineHeight: primitives['--sanity-font-text-1-line-height'],
  },
  description: {
    color: semantic['--sanity-color-surface-default-muted-fg'],
    fontSize: primitives['--sanity-font-text-1-font-size'],
    lineHeight: primitives['--sanity-font-text-1-line-height'],
    margin: 0,
  },
  close: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: 'transparent',
    borderRadius: primitives['--sanity-radius-2'],
    borderWidth: 0,
    color: 'inherit',
    cursor: 'default',
    display: 'flex',
    flexShrink: 0,
    padding: primitives['--sanity-space-1'],
  },
})

/** @public */
export interface ToastParams {
  closable?: boolean
  description?: ReactNode
  duration?: number
  id?: string
  onClose?: () => void
  status?: 'error' | 'warning' | 'success' | 'info'
  title?: ReactNode
}

/** @public */
export interface ToastContextValue {
  version: 0.0
  /**
   * Creates or updates a toast. A toast whose `id` is still showing is updated instead of added.
   * Returns the id.
   */
  push: (params: ToastParams) => string
}

/** @internal */
export function useToast(): ToastContextValue {
  const value = use(KitToastContext)
  if (!value) throw new Error('useToast(): missing context value')
  return value
}

/** @public */
export interface ToastProviderProps {
  children?: ReactNode
  /** The accessible name of a closable toast's close button. */
  closeLabel?: string
  gap?: number | number[]
  padding?: number | number[]
  paddingX?: number | number[]
  paddingY?: number | number[]
  /** Accepted for v4 call sites and ignored: the toast region renders in the browser's top layer. */
  zOffset?: number | number[]
}

const DEFAULT_DURATION = 4000

/**
 * Same `useToast().push()` as v4. The provider creates a UI SDK toaster and renders its region in
 * the top layer, bottom right as in v4.
 * @internal
 */
export function ToastProvider(props: ToastProviderProps) {
  const {children, closeLabel, gap, padding, paddingX, paddingY} = props
  const [toaster] = useState(() => createToaster())

  useEffect(
    () => () => {
      toaster.dismiss()
    },
    [toaster],
  )

  const push = useCallback(
    (params: ToastParams) => {
      const {closable = false, description, duration, id, onClose, status, title} = params
      return toaster(title ?? '', {
        description,
        dismissible: closable,
        duration: duration === undefined ? DEFAULT_DURATION : duration === 0 ? Infinity : duration,
        id,
        onDismiss: () => onClose?.(),
        type: status,
      })
    },
    [toaster],
  )

  const value = useMemo<ToastContextValue>(() => ({push, version: 0.0}), [push])

  return (
    <KitToastContext value={value}>
      {children}
      <ToastRegion
        {...sx([styles.region, layoutStyles({gap, padding, paddingX, paddingY})])}
        align="end"
        side="bottom"
        toaster={toaster}
      >
        {() => (
          <UiToast
            {...stateStyles<{type?: string}>((state) => [
              shared.surfaceVars,
              styles.toast,
              state.type === 'success' && styles.success,
              state.type === 'warning' && styles.warning,
              state.type === 'error' && styles.error,
              state.type === 'info' && styles.info,
            ])}
          >
            <div {...sx(styles.text)}>
              <ToastTitle {...sx(styles.title)} />
              <ToastDescription {...sx(styles.description)} />
            </div>
            <ToastClose {...sx(styles.close)} aria-label={closeLabel}>
              <CloseIcon />
              {closeLabel === undefined ? (
                <Suspense fallback={null}>
                  <DefaultCloseLabel />
                </Suspense>
              ) : null}
            </ToastClose>
          </UiToast>
        )}
      </ToastRegion>
    </KitToastContext>
  )
}

/**
 * The close button's name when the provider sets none, translated where a toast renders, so the
 * provider itself never waits for a locale bundle.
 */
function DefaultCloseLabel() {
  const {t} = useTranslation()
  return <VisuallyHidden>{t('common.toast.close-label')}</VisuallyHidden>
}
