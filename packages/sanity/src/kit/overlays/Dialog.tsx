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
  type Ref,
  use,
  useMemo,
  useState,
} from 'react'

import {useTranslation} from '../../core/i18n/hooks/useTranslation'
import {
  containerWidthStyles,
  paddingStyles,
  type Radius,
  radiusStyles,
  type Responsive,
} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {layoutStyles} from '../primitives/layout'
import {sx} from '../sx'
import {Layer} from './Layer'
import {LegacyPortalBridge} from './legacyPortal'
import {PortalProvider, usePortal} from './Portal'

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
  motion: {
    opacity: {'default': 1, ':is([data-starting-style], [data-ending-style])': 0},
    transitionDuration: primitives['--sanity-motion-duration-base'],
    transitionProperty: 'opacity',
  },
  dark: {colorScheme: 'dark'},
  light: {colorScheme: 'light'},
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
  /** The dialog element, as v4's `ref` was. */
  ref?: Ref<HTMLDivElement>
  /** Popups render in place, in the top layer, so there is nothing to portal. */
  portal?: string
  position?: DialogPosition | DialogPosition[]
  /** The dialog's element. */
  ref?: Ref<HTMLDivElement>
  scheme?: 'light' | 'dark'
  width?: number | 'auto' | Array<number | 'auto'>
  zOffset?: number | number[]
}

/** The close button, named by the caller's label or else the studio's translation of v4's "Close dialog". */
function CloseButton(props: {label?: string}) {
  const {t} = useTranslation()
  return (
    <DialogClose
      {...sx(styles.close)}
      aria-label={props.label ?? t('common.dialog.close-button.aria-label')}
    >
      <CloseIcon />
    </DialogClose>
  )
}

/** The element portals inside the dialog render into: a modal dialog makes the rest of the page inert. */
function createPortalHost(): HTMLElement | null {
  if (typeof document === 'undefined') return null
  const host = document.createElement('div')
  host.dataset['ui'] = 'DialogPortal'
  host.style.display = 'contents'
  return host
}

function attachPortalHost(host: HTMLElement | null) {
  return (node: HTMLElement | null) => {
    if (node && host && host.parentNode !== node) node.append(host)
  }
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
  const parentPortal = usePortal()
  const [portalHost] = useState(createPortalHost)
  const position = positionProp ?? context.position ?? 'fixed'
  const zOffset = zOffsetProp ?? context.zOffset
  const positionValue = Array.isArray(position) ? position[0] : position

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
            layoutStyles({shadow: cardShadow}),
            containerWidthStyles(width),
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
          <PortalProvider
            boundaryElement={parentPortal.boundaryElement}
            element={portalHost}
            __unstable_elements={parentPortal.elements}
          >
            <LegacyPortalBridge element={portalHost}>
              {header || !__unstable_hideCloseButton ? (
                <div {...sx(styles.header)}>
                  <DialogTitle {...sx(styles.title)}>{header}</DialogTitle>
                  {__unstable_hideCloseButton ? null : <CloseButton label={closeButtonLabel} />}
                </div>
              ) : null}
              <div {...sx([styles.body, paddingStyles(padding)])} ref={contentRef}>
                {children}
              </div>
              {footer ? <div {...sx(styles.footer)}>{footer}</div> : null}
              <div {...sx(styles.contents)} ref={attachPortalHost(portalHost)} />
            </LegacyPortalBridge>
          </PortalProvider>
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
