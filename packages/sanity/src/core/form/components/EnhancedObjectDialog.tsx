import {useTelemetry} from '@sanity/telemetry/react'
import {type Path} from '@sanity/types'
import {isEqual} from '@sanity/util/paths'
import * as stylex from '@stylexjs/stylex'
import {
  type DragEvent,
  type ReactNode,
  Suspense,
  useCallback,
  use,
  useEffect,
  useRef,
  useState,
} from 'react'
import {EnhancedObjectDialogScrollContext} from 'sanity/_singletons'

import {Dialog, type DialogProps as UIDialogProps} from '../../../ui-components/dialog/Dialog'
import {BoundaryElementProvider, useGlobalKeyDown} from '../../astryx'
import {LoadingBlock} from '../../components/loadingBlock/LoadingBlock'
import {PopoverDialog} from '../../components/popoverDialog/PopoverDialog'
import {pathToString} from '../../field/paths/helpers'
import {useDialogStack} from '../../hooks/useDialogStack'
import {PresenceOverlay} from '../../presence/overlay/PresenceOverlay'
import {isNativeEditableElement} from '../../studio/copyPaste/utils'
import {EMPTY_ARRAY} from '../../util/empty'
import {VirtualizerScrollInstanceProvider} from '../inputs/arrays/ArrayOfObjectsInput/List/VirtualizerScrollInstanceProvider'
import {
  NestedDialogClosed,
  NestedDialogOpened,
  NestedObjectOpened,
} from '../studio/tree-editing/__telemetry__/nestedObjects.telemetry'
import {useFormBuilder} from '../useFormBuilder'
import {DialogBreadcrumbs} from './breadcrumbs/DialogBreadcrumbs'

const styles = stylex.create({
  // Keeps non-top dialogs in the DOM, with their state, but hides the dialog card and backdrop
  hiddenDialog: {
    'backgroundColor': 'transparent',
    'opacity': 0,
    'pointerEvents': 'none',
    // A native modal dialog's backdrop ignores the dialog's own opacity
    '::backdrop': {
      opacity: 0,
    },
  },
  // A nested dialog sits inside its parent's DOM, and `pointer-events` is inherited through the top
  // layer, so the top-most dialog has to take its events back from a hidden parent
  topDialog: {
    pointerEvents: 'auto',
  },
  container: {
    minHeight: 'min(calc(100vh - 200px), 500px)',
  },
})

const PRESENCE_MARGINS: [number, number, number, number] = [0, 0, 1, 0]

interface SharedProps {
  children?: ReactNode
  header: string
  width: UIDialogProps['width']
}
interface DialogProps extends SharedProps {
  type: 'dialog'
  id?: string
  autofocus?: boolean
  onClose?: () => void
}

interface PopoverProps extends SharedProps {
  type: 'popover'
  id?: string
  legacy_referenceElement: HTMLElement | null
  onClose: () => void
}

/** @internal */
export type EnhancedObjectDialogProps = PopoverProps | DialogProps

function onDragEnter(event: DragEvent<HTMLDivElement>) {
  return event.stopPropagation()
}

function onDrop(event: DragEvent<HTMLDivElement>) {
  return event.stopPropagation()
}

/**
 * @beta
 * Creates a dialog or a popover for editing content.
 * Handles presence and virtual scrolling.
 *
 * When multiple dialogs are open, only the top-most dialog is visible.
 * Non-top dialogs are hidden via CSS while preserving their state.
 */
export function EnhancedObjectDialog(props: EnhancedObjectDialogProps): React.JSX.Element {
  const {children, header, type, width} = props
  const [documentScrollElement, setDocumentScrollElement] = useState<HTMLDivElement | null>(null)
  const containerElement = useRef<HTMLDivElement | null>(null)
  const telemetry = useTelemetry()
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const {__internal} = useFormBuilder()
  const isInspectOpen = Boolean(__internal.inspectOpen)
  const {absolutePath, path} = (children as React.ReactElement)?.props as {
    absolutePath?: Path
    path?: Path
  }

  // Absolute paths have the full path including opened key, while path has only the current path
  // This is important for the breadcrumbs to show the correct path
  // Specifically when opening a key in a PTE
  const currentPath = absolutePath || path

  const {dialogId, isTop, stack, close, navigateTo} = useDialogStack({
    path: currentPath,
  })

  const parentScrollToTop = use(EnhancedObjectDialogScrollContext)
  const scrollToTop = useCallback(
    (targetPath: Path) => {
      if (currentPath && isEqual(targetPath, currentPath)) {
        documentScrollElement?.scrollTo({top: 0})
        return
      }
      parentScrollToTop?.(targetPath)
    },
    [currentPath, documentScrollElement, parentScrollToTop],
  )

  // Reserve space for the scrollbar in the dialog's scrollable content element,
  // so that switching to a tab with overflowing (scrollable) content doesn't
  // cause a horizontal layout shift when the scrollbar appears.
  const handleContentRef = useCallback((element: HTMLDivElement | null) => {
    if (element) {
      element.style.scrollbarGutter = 'stable'
    }
    setDocumentScrollElement(element)
  }, [])

  const currentPathString = pathToString(currentPath ?? EMPTY_ARRAY)

  // navigateTo drops entries at or below the target depth, so the stack can empty while this dialog
  // stays mounted. Without the ref that reads as a second open.
  const hasLoggedOpen = useRef(false)

  useEffect(() => {
    if (hasLoggedOpen.current || stack.length > 0) {
      return
    }

    hasLoggedOpen.current = true
    telemetry.log(NestedDialogOpened, {path: currentPathString})
  }, [currentPathString, stack.length, telemetry])

  const contents = (
    <PresenceOverlay margins={PRESENCE_MARGINS}>
      <div ref={containerElement} {...stylex.props(styles.container)}>
        {/* The dialog owns the boundary for the form nodes it shows: a lazy input, field or item
            loads behind the dialog's loading block instead of hiding the form or block behind it. */}
        <Suspense fallback={<LoadingBlock showText />}>{children}</Suspense>
      </div>
    </PresenceOverlay>
  )

  // Track if we've ever had nested dialogs during this dialog's lifetime
  // Once nested, animation should stay disabled (even when going back to first dialog)
  const [hasEverBeenNested, setHasEverBeenNested] = useState(false)

  // Update state when we have nested dialogs
  useEffect(() => {
    if (stack.length > 1 && !hasEverBeenNested) {
      // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
      setHasEverBeenNested(true)
    }
  }, [stack.length, hasEverBeenNested])

  // Disable animation when there are or have been nested dialogs
  const shouldDisableAnimation = stack.length > 1 || hasEverBeenNested

  const handleGlobalKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Ignore the shortcut while the user is editing text (e.g. inside a code
      // block editor, the Portable Text editor, an input or a textarea), where
      // Cmd/Ctrl+ArrowUp has its own meaning (move the caret to the top).
      if (event.target && isNativeEditableElement(event.target)) {
        return
      }

      // Only the top dialog should respond to the keyboard shortcut
      if (isTop && (event.metaKey || event.ctrlKey) && event.key === 'ArrowUp') {
        event.preventDefault()

        const lastStackPath = stack[stack.length - 1]?.path

        if (lastStackPath && lastStackPath.length > 1) {
          const newLastStackPath = lastStackPath.slice(0, -1)

          if (newLastStackPath.length > 1) {
            telemetry.log(NestedObjectOpened, {path: 'keyboard_shortcut'})
            navigateTo(newLastStackPath)
          } else {
            telemetry.log(NestedDialogClosed)
            close()
          }
        }
      }
    },
    [isTop, stack, navigateTo, close, telemetry],
  )

  const handleStackedDialogClose = useCallback(
    (closeAll?: boolean) => {
      // The dialog's header button passes its click event here, so only an explicit `true`
      // (from the breadcrumbs) means "close everything"
      if (closeAll !== true && stack.length >= 2) {
        telemetry.log(NestedObjectOpened, {path: 'close_button'})
        close({toParent: true})
      } else {
        telemetry.log(NestedDialogClosed)
        close()
      }
    },
    [telemetry, close, stack.length],
  )

  const handleCompleteDialogClose = useCallback(() => {
    if (isInspectOpen) return

    telemetry.log(NestedDialogClosed)
    close()
  }, [close, isInspectOpen, telemetry])

  useGlobalKeyDown(handleGlobalKeyDown)

  if (type === 'dialog') {
    return (
      <EnhancedObjectDialogScrollContext value={scrollToTop}>
        <VirtualizerScrollInstanceProvider
          scrollElement={documentScrollElement}
          containerElement={containerElement}
        >
          <Dialog
            {...stylex.props(isTop ? styles.topDialog : styles.hiddenDialog)}
            __unstable_autoFocus={isTop ? props.autofocus : false}
            contentRef={handleContentRef}
            data-testid="nested-object-dialog"
            header={
              <DialogBreadcrumbs
                currentPath={currentPath}
                onNavigate={navigateTo}
                onClose={handleStackedDialogClose}
              />
            }
            id={dialogId}
            onClose={handleStackedDialogClose}
            onDragEnter={onDragEnter}
            onDrop={onDrop}
            width={width}
            animate={!shouldDisableAnimation}
            onClickOutside={handleCompleteDialogClose}
          >
            <BoundaryElementProvider element={documentScrollElement}>
              {contents}
            </BoundaryElementProvider>
          </Dialog>
        </VirtualizerScrollInstanceProvider>
      </EnhancedObjectDialogScrollContext>
    )
  }

  return (
    <EnhancedObjectDialogScrollContext value={scrollToTop}>
      <VirtualizerScrollInstanceProvider
        scrollElement={documentScrollElement}
        containerElement={containerElement}
      >
        <PopoverDialog
          header={header}
          onClose={handleStackedDialogClose}
          width={width}
          containerRef={setDocumentScrollElement}
          referenceElement={props.legacy_referenceElement}
        >
          <BoundaryElementProvider element={documentScrollElement}>
            {contents}
          </BoundaryElementProvider>
        </PopoverDialog>
      </VirtualizerScrollInstanceProvider>
    </EnhancedObjectDialogScrollContext>
  )
}
