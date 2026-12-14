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
  type ForwardedRef,
  type HTMLProps,
  type ReactNode,
  type Ref,
  type RefObject,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {createPortal} from 'react-dom'
import {KitDialogContext, KitLayerContext} from 'sanity/_singletons'

import {useTranslation} from '../../core/i18n/hooks/useTranslation'
import {atMedia, useMediaIndex} from '../hooks/useMedia'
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
import {Layer, useLayer} from './Layer'
import {LegacyPortalBridge} from './legacyPortal'
import {PortalProvider, resolvePortalElement, usePortal} from './Portal'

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
  backdropInline: {
    position: 'absolute',
    zIndex: primitives['--sanity-layer-dialog'],
  },
  root: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderWidth: 0,
    boxSizing: 'border-box',
    color: semantic['--sanity-color-surface-default-fg'],
    display: 'flex',
    fontFamily: primitives['--sanity-font-family-sans'],
    height: '100%',
    inset: 0,
    justifyContent: 'center',
    margin: 0,
    maxHeight: 'none',
    maxWidth: 'none',
    overflow: 'hidden',
    padding: primitives['--sanity-space-2'],
    // A dialog nested in a hidden one (in the DOM, since popups render in place) still shows.
    pointerEvents: 'auto',
    visibility: 'visible',
    width: '100%',
  },
  rootInline: {
    position: 'absolute',
    zIndex: primitives['--sanity-layer-dialog'],
  },
  card: {
    backgroundColor: semantic['--sanity-color-surface-default-bg'],
    borderRadius: primitives['--sanity-radius-3'],
    boxSizing: 'border-box',
    color: semantic['--sanity-color-surface-default-fg'],
    display: 'flex',
    flexDirection: 'column',
    fontFamily: primitives['--sanity-font-family-sans'],
    maxHeight: '100%',
    overflow: 'hidden',
    // Absolutely positioned content, like a close button over an image, anchors to the card
    position: 'relative',
    width: '100%',
  },
  cardHidden: {
    pointerEvents: 'none',
    visibility: 'hidden',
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

/** @internal */
export interface DialogProps extends Omit<
  HTMLProps<HTMLDivElement>,
  'as' | 'id' | 'width' | 'ref' | 'content' | 'height'
> {
  /** StyleX styles from the caller, applied last. */
  'xstyle'?: stylex.StyleXStyles
  /** @beta */
  '__unstable_autoFocus'?: boolean
  /** @beta */
  '__unstable_hideCloseButton'?: boolean
  'animate'?: boolean
  'cardRadius'?: Responsive<Radius>
  'cardShadow'?: number
  'contentRef'?: ForwardedRef<HTMLDivElement>
  /**
   * Keeps the dialog mounted behind another one: its card is hidden and it has no backdrop. The
   * attribute stays on the dialog's element.
   */
  'data-dialog-hidden'?: string
  'footer'?: ReactNode
  'header'?: ReactNode
  'closeButtonLabel'?: string
  'id': string
  'onActivate'?: (props: {activeElement: HTMLElement | null}) => void
  'onClickOutside'?: () => void
  'onClose'?: () => void
  'padding'?: Responsive<number>
  /**
   * The name of the portal element the dialog renders into, as in v4. It resolves like `Portal`'s
   * target: the named element, else the provider's `default` element. Without a name it renders
   * into the provider's element, and without a provider element where it is rendered, which the UI
   * SDK puts in the body. A dialog inside another dialog lands in that dialog's portal element.
   */
  'portal'?: string
  'position'?: DialogPosition | DialogPosition[]
  /** The dialog's element. */
  'ref'?: Ref<HTMLDivElement>
  'scheme'?: 'light' | 'dark'
  'width'?: number | 'auto' | Array<number | 'auto'>
  'zOffset'?: number | number[]
}

/** The close button, named by the caller's label or else the studio's translation of v4's "Close dialog". */
function CloseButton(props: {label?: string}) {
  return props.label === undefined ? (
    <TranslatedCloseButton />
  ) : (
    <NamedCloseButton label={props.label} />
  )
}

function NamedCloseButton(props: {label: string}) {
  return (
    <DialogClose {...sx(styles.close)} aria-label={props.label}>
      <CloseIcon />
    </DialogClose>
  )
}

/**
 * `useTranslation` suspends until the studio's strings load, so a dialog that must show before
 * they have (the crash screen's) names its close button with `closeButtonLabel` and skips this.
 */
function TranslatedCloseButton() {
  const {t} = useTranslation()
  return <NamedCloseButton label={t('common.dialog.close-button.aria-label')} />
}

/**
 * Keeps `isTopLayer` of the dialog's own layer in a ref the dialog's pointer handler, which sits
 * outside that layer, can read: a popup or menu opened from the dialog registers a layer in it.
 */
function TopLayerTracker(props: {topLayerRef: RefObject<boolean>}) {
  const {topLayerRef} = props
  const {isTopLayer} = useLayer()
  useEffect(() => {
    topLayerRef.current = isTopLayer
  }, [isTopLayer, topLayerRef])
  return null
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
 * close button (shown only when there is an `onClose` and no `__unstable_hideCloseButton`), and
 * `onClickOutside` on a press outside the card while no popup opened from the dialog is showing
 * (which never closes it on its own), so the caller unmounts it, as with v4. `position="absolute"` renders it inside its parent.
 *
 * The DOM is v4's: the element with the `id`, `data-testid` and `role="dialog"` fills the viewport
 * (or its parent) and holds the card, `data-ui="DialogCard"`. A press whose target is that
 * element, not the card, is the press outside: the UI SDK's own outside press never fires, since
 * the dialog's element covers the page.
 * @internal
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
    'data-dialog-hidden': dialogHidden,
    footer,
    header,
    id,
    onActivate,
    onClickOutside,
    onClose,
    padding = 0,
    portal,
    'position': positionProp,
    scheme,
    style,
    width = 0,
    xstyle,
    'zOffset': zOffsetProp,
    ...rest
  } = props
  const context = use(KitDialogContext)
  const parentPortal = usePortal()
  const [portalHost] = useState(createPortalHost)
  const position = positionProp ?? context.position ?? 'fixed'
  const zOffset = zOffsetProp ?? context.zOffset
  const mediaIndex = useMediaIndex()
  const parentLayerZIndex = use(KitLayerContext)?.zIndex ?? 0
  const positionValue = atMedia(position, mediaIndex)
  const inline = positionValue === 'absolute'
  // An inline dialog stacks among its parent's content, so it takes its layer's z-index, as in v4
  const zOffsetValue = zOffset === undefined ? undefined : atMedia(zOffset, mediaIndex)
  const inlineZIndex =
    inline && zOffsetValue !== undefined ? parentLayerZIndex + 1 + zOffsetValue : undefined
  const hidden = dialogHidden !== undefined
  const topLayerRef = useRef(true)
  const showCloseButton = Boolean(onClose) && !__unstable_hideCloseButton

  const target = resolvePortalElement(parentPortal, portal)

  const dialog = (
    <UiDialog
      closeOnOutsidePress={false}
      container={inline ? undefined : (target ?? undefined)}
      onOpenChange={(open, details) => {
        if (open) return
        details.cancel()
        onClose?.()
      }}
      open
    >
      <DialogBackdrop
        {...sx(
          [styles.backdrop, inline && styles.backdropInline],
          undefined,
          inlineZIndex === undefined ? undefined : {zIndex: inlineZIndex},
        )}
      />
      <DialogContent
        {...rest}
        data-dialog-hidden={dialogHidden}
        {...sx(
          [
            styles.root,
            inline && styles.rootInline,
            shared.surfaceVars,
            animate && styles.motion,
            scheme === 'dark' && styles.dark,
            scheme === 'light' && styles.light,
            xstyle,
          ],
          className,
          inlineZIndex === undefined ? style : {...style, zIndex: inlineZIndex},
        )}
        id={id}
        initialFocus={__unstable_autoFocus === false ? 'none' : 'auto'}
        inline={inline}
        onPointerDown={(event) => {
          rest.onPointerDown?.(event)
          // As in v4, only the top layer of the dialog's own stack is dismissed by a press outside
          if (event.target === event.currentTarget && topLayerRef.current) onClickOutside?.()
        }}
      >
        <Layer xstyle={styles.contents} onActivate={onActivate} zOffset={zOffset}>
          <TopLayerTracker topLayerRef={topLayerRef} />
          <PortalProvider
            boundaryElement={parentPortal.boundaryElement}
            element={portalHost}
            outer={parentPortal}
            __unstable_elements={parentPortal.elements}
          >
            <LegacyPortalBridge element={portalHost}>
              <div
                {...sx([
                  styles.card,
                  hidden && styles.cardHidden,
                  shared.surfaceVars,
                  layoutStyles({shadow: cardShadow}),
                  containerWidthStyles(width),
                  radiusStyles(cardRadius),
                ])}
                data-ui="DialogCard"
              >
                {header || showCloseButton ? (
                  <div {...sx(styles.header)}>
                    <DialogTitle {...sx(styles.title)}>{header}</DialogTitle>
                    {showCloseButton ? <CloseButton label={closeButtonLabel} /> : null}
                  </div>
                ) : null}
                <div {...sx([styles.body, paddingStyles(padding)])} ref={contentRef}>
                  {children}
                </div>
                {footer ? <div {...sx(styles.footer)}>{footer}</div> : null}
              </div>
              <div {...sx(styles.contents)} ref={attachPortalHost(portalHost)} />
            </LegacyPortalBridge>
          </PortalProvider>
        </Layer>
      </DialogContent>
    </UiDialog>
  )

  return target ? createPortal(dialog, target) : dialog
}

/** @beta */
export interface DialogContextValue {
  version: 0.0
  position?: DialogPosition | DialogPosition[]
  zOffset?: number | number[]
}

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
  return <KitDialogContext value={value}>{children}</KitDialogContext>
}

/** @beta */
export function useDialog(): DialogContextValue {
  return use(KitDialogContext)
}
