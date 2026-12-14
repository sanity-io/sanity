import {Dialog as DialogPrimitive} from '@base-ui/react/dialog'
import {CloseIcon} from '@sanity/icons/Close'
import {clsx} from 'clsx'
import {
  type ForwardedRef,
  type HTMLProps,
  type ReactNode,
  use,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
} from 'react'
import {KitDialogContext} from 'sanity/_singletons'

import {useTranslation} from '../../../core/i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {useBoundaryElement} from '../../layer/BoundaryElementProvider'
import {LAYER_Z_OFFSET} from '../../layer/constants'
import {type LayerProps} from '../../layer/Layer'
import {LayerProvider} from '../../layer/LayerProvider'
import {resolvePortalElement, usePortal} from '../../layer/Portal'
import {useLayer} from '../../layer/useLayer'
import {useLayerActivation} from '../../layer/useLayerActivation'
import {paddingDefs, positionDefs, shapeDefs, sizeDefs, resolveProps} from '../../props'
import {focusFirstDescendant, focusLastDescendant} from '../../utils/focus'
import {mergeRefs} from '../../utils/mergeRefs'
import {containerWidthToPx} from '../containerSizes'
import {surface} from '../popup.css'
import {tone} from '../tone.css'
import {
  card as cardClass,
  cardColumn,
  cardContainer,
  cardContainerAnimated,
  closeButton,
  closeSlot,
  content as contentClass,
  footer as footerClass,
  header as headerClass,
  headerRow,
  headerText,
  headerTitle,
  root,
  rootAnimated,
} from './Dialog.css'
import {type DialogPosition} from './DialogProvider'

type Radius = number | 'full'

/** @public */
export interface DialogProps {
  /** @beta */
  __unstable_autoFocus?: boolean
  /** @beta */
  __unstable_hideCloseButton?: boolean
  cardRadius?: Radius | Radius[]
  cardShadow?: number | number[]
  contentRef?: ForwardedRef<HTMLDivElement>
  footer?: ReactNode
  header?: ReactNode
  id: string
  /** A callback that fires when the dialog becomes the top layer when it was not the top layer before. */
  onActivate?: LayerProps['onActivate']
  /**
   * Called on a mouse down outside the dialog's card, while the dialog is the top layer. The
   * dialog never closes by itself.
   */
  onClickOutside?: () => void
  /** Called on Escape, while the dialog is the top layer. The dialog never closes by itself. */
  onClose?: () => void
  /** The name of the portal element to render in. */
  portal?: string
  padding?: number | number[]
  position?: DialogPosition | DialogPosition[]
  scheme?: 'light' | 'dark'
  /** The `container` scale index of the card's maximum width. */
  width?: number | 'auto' | (number | 'auto')[]
  zOffset?: number | number[]
  /**
   * Whether the dialog should animate in on mount.
   *
   * @beta
   * @defaultValue false
   */
  animate?: boolean
}

function toArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

function containsOrEquals(parent: Element, node: Node): boolean {
  return parent === node || parent.contains(node)
}

/** Whether `target` is in the boundary element or the portal element, when there are any. */
function isTargetWithinScope(
  boundaryElement: HTMLElement | null,
  portalElement: HTMLElement | null,
  target: Node,
): boolean {
  return (
    !boundaryElement ||
    !portalElement ||
    containsOrEquals(boundaryElement, target) ||
    containsOrEquals(portalElement, target)
  )
}

/**
 * A modal dialog: a card on a backdrop, in a layer of its own, with focus trapped inside it.
 * `onClose` (Escape) and `onClickOutside` are reported to the caller, who decides whether the
 * dialog goes away. Escape and outside clicks only count while the dialog is the top layer, so a
 * popover or another dialog opened from it gets them first.
 *
 * @public
 */
export function Dialog(
  props: DialogProps & Omit<HTMLProps<HTMLDivElement>, 'as' | 'id' | 'width'>,
): React.JSX.Element {
  const dialog = use(KitDialogContext)
  const zOffset = props.zOffset ?? (dialog.zOffset || LAYER_Z_OFFSET.dialog)

  return (
    <LayerProvider zOffset={zOffset}>
      <DialogLayer {...props} />
    </LayerProvider>
  )
}

function DialogLayer(props: DialogProps & Omit<HTMLProps<HTMLDivElement>, 'as' | 'id' | 'width'>) {
  const {
    __unstable_autoFocus: autoFocus = true,
    __unstable_hideCloseButton: hideCloseButton = false,
    animate = false,
    cardRadius = 4,
    cardShadow = 3,
    children,
    className,
    contentRef: forwardedContentRef,
    footer,
    header,
    id,
    onActivate,
    onClickOutside,
    onClose,
    onFocus,
    padding = 3,
    portal: portalName,
    position: positionProp,
    ref,
    scheme,
    style,
    width = 0,
    zOffset: _zOffset,
    ...rest
  } = props

  const {t} = useTranslation(studioLocaleNamespace)
  const dialog = use(KitDialogContext)
  const portal = usePortal()
  const portalElement = resolvePortalElement(portal, portalName)
  const boundaryElement = useBoundaryElement().element
  const {isTopLayer, zIndex} = useLayer()

  const rootRef = useRef<HTMLDivElement | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  // The elements mount a render after the dialog does (Base UI portals in an effect), so a handle
  // that reads `rootRef.current` once would see `null`
  const setRoot = useMemo(() => mergeRefs(rootRef, ref), [ref])
  const setContent = useMemo(
    () => mergeRefs(contentRef, forwardedContentRef),
    [forwardedContentRef],
  )

  const handleFocus = useLayerActivation({elementRef: rootRef, onActivate, onFocus})

  const labelId = `${id}_label`
  const showCloseButton = !!onClose && !hideCloseButton
  const showHeader = !!header || showCloseButton

  const handleOutsideMouseDown = useEffectEvent((event: MouseEvent) => {
    const target = event.target
    if (!isTopLayer || !onClickOutside || !(target instanceof Node)) return
    const card = cardRef.current
    if (card && containsOrEquals(card, target)) return
    if (isTargetWithinScope(boundaryElement, portalElement, target)) onClickOutside()
  })

  useEffect(() => {
    const handler = (event: MouseEvent) => handleOutsideMouseDown(event)
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Base UI wraps the dialog in two focus guards and moves the focus off one on the next animation
  // frame. Firefox and WebKit have the focus rest on the guard until then (and a second Tab leaves
  // the page), so the focus is wrapped synchronously, first.
  useEffect(() => {
    const handler = (event: FocusEvent) => {
      const guard = event.target
      const root = rootRef.current
      if (
        !(guard instanceof HTMLElement) ||
        !root ||
        !guard.hasAttribute('data-base-ui-focus-guard')
      ) {
        return
      }
      if (guard.parentElement !== root.parentElement) return
      if (guard.nextElementSibling === root) focusLastDescendant(root)
      else if (guard.previousElementSibling === root) focusFirstDescendant(root)
    }
    document.addEventListener('focusin', handler)
    return () => document.removeEventListener('focusin', handler)
  }, [])

  const rootProps = resolveProps(
    {
      position: toArray(positionProp ?? (dialog.position || 'fixed')),
      padding: toArray(padding),
    },
    {...positionDefs, ...paddingDefs},
  )
  const containerProps = resolveProps(
    {maxWidth: containerWidthToPx(toArray(width), 'none')},
    sizeDefs,
  )
  const shape = resolveProps({radius: toArray(cardRadius), shadow: toArray(cardShadow)}, shapeDefs)

  return (
    <DialogPrimitive.Root
      disablePointerDismissal
      modal="trap-focus"
      onOpenChange={(_open, details) => {
        if (details.reason !== 'escape-key') {
          details.cancel()
          return
        }
        const target = document.activeElement
        if (
          isTopLayer &&
          onClose &&
          (!target || isTargetWithinScope(boundaryElement, portalElement, target))
        ) {
          // Base UI prevents the key's default action and stops it from propagating, as `Dialog` does
          onClose()
          return
        }
        details.cancel()
        details.allowPropagation()
      }}
      open
    >
      <DialogPrimitive.Portal container={portalElement ?? undefined}>
        <DialogPrimitive.Popup
          aria-labelledby={labelId}
          aria-modal
          data-ui="Dialog"
          {...rest}
          className={clsx(
            root,
            tone.default,
            rootProps.className,
            animate ? rootAnimated : undefined,
            className,
          )}
          id={id}
          initialFocus={autoFocus}
          onFocus={handleFocus}
          ref={setRoot}
          style={{...rootProps.style, ...style, zIndex}}
        >
          <div
            className={clsx(
              cardContainer,
              containerProps.className,
              animate ? cardContainerAnimated : undefined,
            )}
            data-ui="DialogCard"
            style={containerProps.style}
          >
            <div
              className={clsx(surface, tone.default, cardClass, shape.className)}
              data-scheme={scheme}
              data-ui="Card"
              ref={cardRef}
            >
              <div className={cardColumn}>
                {showHeader ? (
                  <div className={headerClass} data-ui="DialogHeader">
                    <div className={headerRow}>
                      <div className={headerTitle}>
                        {header ? (
                          <span className={headerText} id={labelId}>
                            {header}
                          </span>
                        ) : null}
                      </div>
                      {showCloseButton ? (
                        <div className={closeSlot}>
                          <button
                            aria-label={t('ui-kit.dialog.close-button.aria-label', {
                              defaultValue: 'Close dialog',
                            })}
                            className={closeButton}
                            onClick={onClose}
                            type="button"
                          >
                            <CloseIcon />
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}
                <div
                  className={contentClass}
                  data-ui="DialogContent"
                  ref={setContent}
                  tabIndex={-1}
                >
                  {children}
                </div>
                {footer ? (
                  <div className={footerClass} data-ui="DialogFooter">
                    {footer}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
