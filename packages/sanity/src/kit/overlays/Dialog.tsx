import {components, primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {
  Dialog as UiDialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from '@ui-sdk/react/dialog'
import {
  // oxlint-disable-next-line eslint/no-restricted-imports -- the kit is imported relatively into the one `sanity` bundle, so its contexts cannot be duplicated
  createContext,
  type ForwardedRef,
  type HTMLProps,
  type ReactNode,
  use,
  useMemo,
} from 'react'

import {paddingStyles, type Radius, radiusStyles, type Responsive} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {sx} from '../sx'
import {Layer} from './Layer'

const styles = stylex.create({
  backdrop: {
    // A dialog that carries `data-dialog-hidden` is kept mounted behind another one: no backdrop.
    backgroundColor: {
      'default': semantic['--sanity-color-surface-default-backdrop'],
      ':has(+ [data-dialog-hidden])': 'transparent',
    },
    inset: 0,
    position: 'fixed',
  },
  content: {
    backgroundColor: semantic['--sanity-color-surface-default-bg'],
    borderRadius: primitives['--sanity-radius-3'],
    borderWidth: 0,
    boxShadow: semantic['--sanity-elevation-4'],
    boxSizing: 'border-box',
    color: semantic['--sanity-color-surface-default-fg'],
    display: 'flex',
    flexDirection: 'column',
    fontFamily: primitives['--sanity-font-family-sans'],
    height: 'fit-content',
    inset: 0,
    marginBlock: 'auto',
    marginInline: 'auto',
    maxHeight: 'calc(100dvh - 2 * 8px)',
    maxWidth: 'calc(100vw - 2 * 8px)',
    overflow: 'hidden',
    padding: 0,
  },
  contents: {
    display: 'contents',
  },
  width: (width: string) => ({width}),
  autoWidth: {width: 'auto'},
  motion: {
    opacity: {'default': 1, ':is([data-starting-style], [data-ending-style])': 0},
    transitionDuration: primitives['--sanity-motion-duration-base'],
    transitionProperty: 'opacity',
  },
  dark: {colorScheme: 'dark'},
  light: {colorScheme: 'light'},
  noShadow: {boxShadow: 'none'},
  header: {
    alignItems: 'center',
    borderBlockEndColor: semantic['--sanity-color-surface-default-border'],
    borderBlockEndStyle: 'solid',
    borderBlockEndWidth: primitives['--sanity-size-border-width'],
    boxSizing: 'border-box',
    display: 'flex',
    flexShrink: 0,
    gap: primitives['--sanity-space-2'],
    justifyContent: 'space-between',
    minHeight: components['--sanity-pane-header-height'],
    paddingBlock: primitives['--sanity-space-2'],
    paddingInlineEnd: primitives['--sanity-space-2'],
    paddingInlineStart: primitives['--sanity-space-3'],
  },
  title: {
    flex: 1,
    fontSize: primitives['--sanity-font-heading-0-font-size'],
    fontWeight: primitives['--sanity-font-text-weight-semibold'],
    lineHeight: primitives['--sanity-font-heading-0-line-height'],
    margin: 0,
    minWidth: 0,
  },
  close: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: {
      'default': 'transparent',
      ':hover': semantic['--sanity-color-ghost-default-hovered-bg'],
    },
    borderRadius: primitives['--sanity-radius-2'],
    borderWidth: 0,
    color: semantic['--sanity-color-surface-default-icon'],
    cursor: 'default',
    display: 'flex',
    flexShrink: 0,
    font: 'inherit',
    padding: primitives['--sanity-space-2'],
  },
  body: {
    boxSizing: 'border-box',
    flex: '1 1 auto',
    minHeight: 0,
    overflow: 'auto',
  },
  footer: {
    borderBlockStartColor: semantic['--sanity-color-surface-default-border'],
    borderBlockStartStyle: 'solid',
    borderBlockStartWidth: primitives['--sanity-size-border-width'],
    boxSizing: 'border-box',
    flexShrink: 0,
    padding: primitives['--sanity-space-3'],
  },
})

const CONTAINERS = [
  primitives['--sanity-container-0'],
  primitives['--sanity-container-1'],
  primitives['--sanity-container-2'],
  primitives['--sanity-container-3'],
  primitives['--sanity-container-4'],
  primitives['--sanity-container-5'],
] as const

const SHADOWS = [
  undefined,
  semantic['--sanity-elevation-1'],
  semantic['--sanity-elevation-2'],
  semantic['--sanity-elevation-3'],
  semantic['--sanity-elevation-4'],
  semantic['--sanity-elevation-5'],
] as const

const shadowStyles = stylex.create({
  elevation: (boxShadow: string) => ({boxShadow}),
})

/** @public */
export type DialogPosition = 'absolute' | 'fixed'

/** @public */
export interface DialogProps extends Omit<
  HTMLProps<HTMLDivElement>,
  'as' | 'id' | 'width' | 'ref' | 'content' | 'height'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: stylex.StyleXStyles
  /** @beta */
  __unstable_autoFocus?: boolean
  /** @beta */
  __unstable_hideCloseButton?: boolean
  animate?: boolean
  cardRadius?: Responsive<Radius>
  cardShadow?: number
  contentRef?: ForwardedRef<HTMLDivElement>
  footer?: ReactNode
  header?: ReactNode
  closeButtonLabel?: string
  id: string
  onActivate?: (props: {activeElement: HTMLElement | null}) => void
  onClickOutside?: () => void
  onClose?: () => void
  padding?: Responsive<number>
  /** Popups render in place, in the top layer, so there is nothing to portal. */
  portal?: string
  position?: DialogPosition | DialogPosition[]
  scheme?: 'light' | 'dark'
  width?: number | 'auto' | Array<number | 'auto'>
  zOffset?: number | number[]
}

/**
 * Same props as v4's `Dialog`. It is open while it is mounted: `onClose` runs on Escape and the
 * close button, and `onClickOutside` on a press outside it (which never closes it on its own), so
 * the caller unmounts it, as with v4. `position="absolute"` renders it inside its parent.
 */
export function Dialog(props: DialogProps) {
  const {
    __unstable_autoFocus,
    __unstable_hideCloseButton,
    animate,
    cardRadius = 3,
    cardShadow = 4,
    children,
    closeButtonLabel,
    className,
    contentRef,
    footer,
    header,
    id,
    onActivate,
    onClickOutside,
    onClose,
    padding = 0,
    portal: _portal,
    position: positionProp,
    scheme,
    style,
    width = 0,
    xstyle,
    zOffset: zOffsetProp,
    ...rest
  } = props
  const context = use(DialogContext)
  const position = positionProp ?? context.position ?? 'fixed'
  const zOffset = zOffsetProp ?? context.zOffset
  const positionValue = Array.isArray(position) ? position[0] : position
  const widthValue = Array.isArray(width) ? width[0] : width

  return (
    <UiDialog
      closeOnOutsidePress={Boolean(onClickOutside)}
      onOpenChange={(open, details) => {
        if (open) return
        if (details.reason === 'outside-press') {
          details.cancel()
          onClickOutside?.()
          return
        }
        details.cancel()
        onClose?.()
      }}
      open
    >
      {positionValue === 'absolute' ? null : <DialogBackdrop {...sx(styles.backdrop)} />}
      <DialogContent
        {...rest}
        {...sx(
          [
            styles.content,
            shared.surfaceVars,
            animate && styles.motion,
            scheme === 'dark' && styles.dark,
            scheme === 'light' && styles.light,
            SHADOWS[cardShadow] ? shadowStyles.elevation(SHADOWS[cardShadow]) : styles.noShadow,
            widthValue === 'auto'
              ? styles.autoWidth
              : styles.width(CONTAINERS[Math.min(widthValue, CONTAINERS.length - 1)]!),
            radiusStyles(cardRadius),
            xstyle,
          ],
          className,
          style,
        )}
        id={id}
        initialFocus={__unstable_autoFocus === false ? 'none' : 'auto'}
        inline={positionValue === 'absolute'}
      >
        <Layer {...sx(styles.contents)} onActivate={onActivate} zOffset={zOffset}>
          {header || !__unstable_hideCloseButton ? (
            <div {...sx(styles.header)}>
              <DialogTitle {...sx(styles.title)}>{header}</DialogTitle>
              {__unstable_hideCloseButton ? null : (
                <DialogClose {...sx(styles.close)} aria-label={closeButtonLabel}>
                  <CloseIcon />
                </DialogClose>
              )}
            </div>
          ) : null}
          <div {...sx([styles.body, paddingStyles(padding)])} ref={contentRef}>
            {children}
          </div>
          {footer ? <div {...sx(styles.footer)}>{footer}</div> : null}
        </Layer>
      </DialogContent>
    </UiDialog>
  )
}

/** @beta */
export interface DialogContextValue {
  version: 0.0
  position?: DialogPosition | DialogPosition[]
  zOffset?: number | number[]
}

/** @internal */
export const DialogContext = createContext<DialogContextValue>({version: 0.0})

/** @beta */
export interface DialogProviderProps {
  children?: ReactNode
  position?: DialogPosition | DialogPosition[]
  zOffset?: number | number[]
}

/** @beta */
export function DialogProvider(props: DialogProviderProps) {
  const {children, position, zOffset} = props
  const value = useMemo<DialogContextValue>(
    () => ({position, version: 0.0, zOffset}),
    [position, zOffset],
  )
  return <DialogContext value={value}>{children}</DialogContext>
}

/** @beta */
export function useDialog(): DialogContextValue {
  return use(DialogContext)
}
