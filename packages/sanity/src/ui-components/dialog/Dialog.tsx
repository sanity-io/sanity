import {Dialog as AstryxDialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {Text} from '@astryxdesign/core/Text'
import {Theme} from '@astryxdesign/core/theme'
import {sanityTheme} from '@repo/eval-sanity-theme/astryx/sanity.theme.ts'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {
  type CSSProperties,
  type HTMLProps,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefAttributes,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
} from 'react'
import {createPortal} from 'react-dom'
import {useTranslation} from 'react-i18next'

import {PortalProvider, usePortal} from '../../core/astryx'
import {focusFirstDescendant} from '../../core/astryx/hooks/focus'
import {PortalBoundaryProvider} from '../../core/components/portalBoundary/PortalBoundaryProvider'
import {usePortalBoundary} from '../../core/components/portalBoundary/usePortalBoundary'
import {useIsTopLayer} from '../_shared/overlayEvents'
import {Button, type LooseButtonProps} from '../button/Button'

const styles = stylex.create({
  still: {
    '::backdrop': {
      animationName: 'none',
    },
    'animationName': 'none',
  },
  // The dialog's content column. `data-ui="DialogCard"` names it, as on v4, for the shared e2e specs
  card: {
    display: 'flex',
    flex: '1 1 auto',
    flexDirection: 'column',
    minHeight: 0,
  },
  body: {
    boxSizing: 'border-box',
    flex: '1 1 auto',
    minHeight: 0,
    overflow: 'auto',
  },
  header: {
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: semantic['--sanity-color-surface-default-border'],
    flex: 'none',
    padding: primitives['--sanity-space-3'],
  },
  padded: {
    padding: primitives['--sanity-space-4'],
  },
  footer: {
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: semantic['--sanity-color-surface-default-border'],
    display: 'flex',
    flex: 'none',
    gap: primitives['--sanity-space-3'],
    justifyContent: 'flex-end',
    padding: primitives['--sanity-space-3'],
  },
  description: {
    flexBasis: '0%',
    flexGrow: 1,
    paddingInlineStart: primitives['--sanity-space-1'],
  },
})

/**
 * The name of the portal element dialogs render into. A dialog's own `PortalProvider` points at the
 * dialog (for the `@sanity/ui` 4 portals that must sit above it), so a dialog opened inside it
 * reads where the outermost dialog went instead and ends up beside it, as on `@sanity/ui` 4.
 */
const DIALOG_HOST = '__sanity_dialog_host'

type DialogWidth = 'auto' | number | ('auto' | number)[]

/** @internal */
export type DialogProps = {
  /**
   * Whether a title that holds controls hands the focus to the first of them when the dialog opens
   * (default `true`). Astryx focuses the dialog title itself, which the `@sanity/ui` 4 dialog did
   * not: it focused its first control.
   */
  __unstable_autoFocus?: boolean
  __unstable_hideCloseButton?: boolean
  /** Set to `false` to open without Astryx's entrance motion. */
  animate?: boolean
  contentRef?: Ref<HTMLDivElement>
  header?: ReactNode
  id: string
  /**
   * The id of the element that names the dialog, for a dialog whose heading is not its `header`
   * (a `header` names the dialog by itself).
   */
  labelledBy?: string
  /** Called when the dialog becomes the topmost one. */
  onActivate?: () => void
  onClickOutside?: () => void
  onClose?: () => void
  /** Dialogs render in the top layer, so there is no portal to pick. */
  portal?: string
  position?: 'absolute' | 'fixed'
  /** Renders the dialog in this colour scheme instead of the one of the page. */
  scheme?: 'light' | 'dark'
  /**
   * A container width index (`0` to `5`), or `auto`. A list of them, one for each breakpoint, takes
   * the last one: Astryx keeps a dialog inside a narrow viewport by itself.
   */
  width?: DialogWidth
  /**
   * Dialog body height.
   * Set this to '100%' if you want overflow body content to be contained
   * and not trigger dynamic border visibility.
   */
  bodyHeight?: CSSProperties['height']
  children?: ReactNode
  zOffset?: number
  footer?: {
    cancelButton?: Omit<LooseButtonProps, 'size'>
    confirmButton?: Omit<LooseButtonProps, 'size'>
    /**
     * Description to be displayed side by side with the buttons.
     */
    description?: string
  }
  /**
   * If enabled, removes all default padding from dialog content.
   */
  padding?: boolean
}

function toDialogWidth(width: DialogWidth | undefined): string | undefined {
  const single = Array.isArray(width) ? width.at(-1) : width
  if (single === undefined) return undefined
  return single === 'auto' ? 'auto' : `var(--sanity-container-${single})`
}

/**
 * Customized Astryx <Dialog> that enforces an opinionated footer layout with a max of two buttons (confirm and cancel).
 *
 * The dialog is open while it is mounted, as the `@sanity/ui` dialog it replaces was.
 *
 * @internal
 */
export function Dialog({
  ref,
  animate = true,
  bodyHeight,
  children,
  contentRef,
  footer,
  header,
  id,
  labelledBy,
  onActivate,
  onClickOutside,
  onClose,
  padding = true,
  scheme,
  width,
  '__unstable_autoFocus': autoFocus = true,
  __unstable_hideCloseButton,
  className,
  'data-testid': testId,
  onDragEnter,
  onDrop,
}: DialogProps &
  Pick<HTMLProps<HTMLDivElement>, 'className' | 'onDragEnter' | 'onDrop'> & {
    'data-testid'?: string
  } & RefAttributes<HTMLDivElement>) {
  const {t} = useTranslation()
  const isTopLayer = useIsTopLayer()
  const portal = usePortal()
  const dialogHost = portal.elements?.[DIALOG_HOST] ?? portal.element
  const portalElements = useMemo(
    () => ({...portal.elements, [DIALOG_HOST]: dialogHost}),
    [portal.elements, dialogHost],
  )
  // The dialog sits in the top layer and positions against the viewport, so the boundary the
  // surrounding surface declared still holds for what it portals: declare it for its own portal
  const portalBoundary = usePortalBoundary()
  const [dialogElement, setDialogElement] = useState<HTMLDialogElement | null>(null)
  const handleRef = useCallback(
    (element: HTMLDialogElement | null) => {
      setDialogElement(element)
      if (typeof ref === 'function') ref(element as HTMLDivElement | null)
      else if (ref) ref.current = element as HTMLDivElement | null
    },
    [ref],
  )

  const activate = useEffectEvent(() => onActivate?.())
  useEffect(() => {
    if (isTopLayer) activate()
  }, [isTopLayer])

  useEffect(() => {
    if (!autoFocus || !dialogElement) return
    // Astryx focuses the title when the dialog opens. A title that holds controls (the breadcrumbs
    // of an object dialog) hands the focus to the first of them, as the `@sanity/ui` 4 dialog,
    // which focused its first control, did. The dialog's own close button is not part of the title,
    // so it never takes the focus.
    const title = dialogElement.querySelector<HTMLElement>('[data-autofocus="dialog-title"]')
    if (title && document.activeElement === title) focusFirstDescendant(title)
  }, [autoFocus, dialogElement])

  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClickOutside?.()
  }

  const hasFooterButtons = footer?.confirmButton || footer?.cancelButton

  const dialog = (
    <AstryxDialog
      aria-labelledby={labelledBy}
      className={className}
      data-testid={testId}
      id={id}
      isOpen
      onClick={handleClick}
      onDragEnter={onDragEnter as never}
      onDrop={onDrop as never}
      onOpenChange={(isOpen: boolean) => {
        if (!isOpen) onClose?.()
      }}
      padding={0}
      // `form` keeps the `dialog` role (`required` makes it an `alertdialog`) and lets Astryx's layer
      // stack own Escape, while the backdrop click stays with `onClickOutside`.
      purpose="form"
      ref={handleRef}
      width={toDialogWidth(width)}
      xstyle={animate ? undefined : styles.still}
    >
      {/* A modal dialog sits in the top layer, above anything the `@sanity/ui` 4 portals put in
          `document.body` (an autocomplete's list, say): they render inside the dialog instead */}
      <PortalProvider element={dialogElement ?? undefined} __unstable_elements={portalElements}>
        <PortalBoundaryProvider element={portalBoundary} portalElement={dialogElement}>
          <div {...stylex.props(styles.card)} data-ui="DialogCard">
            {header ? (
              <div {...stylex.props(styles.header)}>
                <DialogHeader
                  hasDivider={false}
                  onOpenChange={
                    __unstable_hideCloseButton || !onClose
                      ? undefined
                      : (isOpen: boolean) => {
                          if (!isOpen) onClose()
                        }
                  }
                  title={header}
                />
              </div>
            ) : null}
            <div
              {...stylex.props(styles.body, padding ? styles.padded : null)}
              data-ui="DialogContent"
              ref={contentRef}
              style={{height: bodyHeight}}
            >
              {children}
            </div>
            {hasFooterButtons ? (
              <div {...stylex.props(styles.footer)}>
                {footer?.description ? (
                  <div {...stylex.props(styles.description)}>
                    <Text type="supporting" color="secondary" display="block">
                      {footer.description}
                    </Text>
                  </div>
                ) : null}
                {onClose ? (
                  <Button
                    data-testid="cancel-button"
                    mode="bleed"
                    onClick={onClose}
                    text={t('common.dialog.cancel-button.text')}
                    tone="default"
                    {...footer.cancelButton}
                  />
                ) : null}
                {footer.confirmButton ? (
                  <Button
                    data-testid="confirm-button"
                    mode="default"
                    text={t('common.dialog.confirm-button.text')}
                    tone="critical"
                    {...footer.confirmButton}
                  />
                ) : null}
              </div>
            ) : null}
          </div>
        </PortalBoundaryProvider>
      </PortalProvider>
    </AstryxDialog>
  )

  // A caller that asks for a scheme gets it for the dialog and everything in it, whatever the page's
  const themed = scheme ? (
    <Theme theme={sanityTheme} mode={scheme}>
      {dialog}
    </Theme>
  ) : (
    dialog
  )

  // The dialog sits in the top layer wherever it is in the document, so it goes to the portal
  // element like the `@sanity/ui` 4 dialog did: the surface that owns a portal (a document pane)
  // contains its dialogs, and a field's DOM holds none of the dialogs its items open
  return dialogHost ? createPortal(themed, dialogHost) : themed
}
