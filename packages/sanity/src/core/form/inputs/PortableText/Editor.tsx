import {
  type EditorSelection,
  PortableTextEditable,
  type PortableTextEditableProps,
  type RangeDecoration,
} from '@portabletext/editor'
import {type Path} from '@sanity/types'
import {clsx} from 'clsx'
import {type ReactNode, useCallback, useMemo, useState} from 'react'

import {BoundaryElementProvider} from '../../../../ui-components/boundaryElement/BoundaryElementProvider'
import {useBoundaryElement} from '../../../../ui-components/boundaryElement/useBoundaryElement'
import {useGlobalKeyDown} from '../../../../ui-components/hooks/useGlobalKeyDown'
import {useLayer} from '../../../../ui-components/layer/useLayer'
import {toneClassName} from '../../../../ui-components/tones/tones'
import {TooltipDelayGroupProvider} from '../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {ScrollContainer} from '../../../components/scroll/scrollContainer'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {PresenceOverlay} from '../../../presence/overlay/PresenceOverlay'
import {type OnPasteFn, type PortableTextInputProps} from '../../types/inputProps'
import {useFormBuilder} from '../../useFormBuilder'
import {usePortableTextMemberSchemaTypes} from './contexts/PortableTextMemberSchemaTypes'
import {
  editableCard,
  editableContentFullscreen,
  editableWrapper,
  editableWrapperFullscreen,
  editableWrapperOneLine,
  placeholder,
  root,
  rootOneLine,
  scroller,
} from './Editor.css'
import {type PortableTextInputHotkeys} from './hooks/useHotKeys'
import {useInitialSelection} from './hooks/useInitialSelection'
import {useScrollSelectionIntoView} from './hooks/useScrollSelectionIntoView'
import {useSpellCheck} from './hooks/useSpellCheck'
import {Toolbar} from './toolbar/Toolbar'
import {ToolbarCard} from './ToolbarCard'

const noOutlineStyle = {outline: 'none'} as const

// The <FormBuilder> id that represents the default (document pane) form layout.
// This is used to determine whether this editor should apply document pane specific styling.
const FORM_BUILDER_DEFAULT_ID = 'root'

interface EditorProps {
  elementRef: React.RefObject<HTMLDivElement | null>
  hideToolbar?: boolean
  hotkeys: PortableTextInputHotkeys
  initialSelection?: EditorSelection
  isActive: boolean
  isFullscreen: boolean
  isOneLine: boolean
  onCopy?: PortableTextInputProps['onCopy']
  onItemOpen: (path: Path) => void
  onPaste?: OnPasteFn
  onToggleFullscreen: () => void
  path: Path
  readOnly?: boolean
  rangeDecorations?: RangeDecoration[]
  scrollElement: HTMLElement | null
  setPortalElement?: (portalElement: HTMLDivElement | null) => void
  setScrollElement: (scrollElement: HTMLElement | null) => void
  ariaDescribedBy: string | undefined
}

/**
 * @internal
 */
export function Editor(props: EditorProps): ReactNode {
  const {
    elementRef,
    hideToolbar,
    hotkeys,
    initialSelection,
    isActive,
    isFullscreen,
    isOneLine,
    onCopy,
    onItemOpen,
    onPaste,
    onToggleFullscreen,
    path,
    readOnly,
    rangeDecorations,
    scrollElement,
    setPortalElement,
    setScrollElement,
    ariaDescribedBy,
  } = props
  const {id} = useFormBuilder()
  const {t} = useTranslation()
  const {isTopLayer} = useLayer()

  const {element: boundaryElement} = useBoundaryElement()
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null)

  // Let escape close fullscreen mode
  useGlobalKeyDown(
    useCallback(
      (event: KeyboardEvent) => {
        if (!isTopLayer || !isFullscreen) {
          return
        }
        if (event.key === 'Escape') {
          onToggleFullscreen()
        }
      },
      [onToggleFullscreen, isFullscreen, isTopLayer],
    ),
  )

  const renderPlaceholder = useCallback(
    () => (
      <span className={placeholder} data-testid="pt-input-placeholder">
        {t('inputs.portable-text.empty-placeholder')}
      </span>
    ),
    [t],
  )
  const spellCheck = useSpellCheck()

  const scrollSelectionIntoView = useScrollSelectionIntoView(scrollElement)
  const schemaTypes = usePortableTextMemberSchemaTypes()

  useInitialSelection(initialSelection)

  const editable = useMemo(() => {
    const editableProps = {
      'aria-describedby': ariaDescribedBy,
      // oxlint-disable-next-line no-deprecated -- custom hotkeys receive the React event and a PortableTextEditor, which keyboard.keydown Behaviors do not carry
      hotkeys,
      // oxlint-disable-next-line no-deprecated -- the deprecated onCopy input prop receives the React clipboard event, which clipboard.copy Behaviors do not carry
      onCopy,
      // Hands the deprecated onPaste input prop Studio's schema types instead of the editor's schema
      // oxlint-disable-next-line no-deprecated -- that handler receives the React clipboard event, which clipboard.paste Behaviors do not carry
      'onPaste': onPaste && ((data) => onPaste({...data, schemaTypes})),
      rangeDecorations,
      'ref': elementRef,
      renderPlaceholder,
      scrollSelectionIntoView,
      spellCheck,
      'style': noOutlineStyle,
    } satisfies PortableTextEditableProps

    return <PortableTextEditable {...editableProps} />
  }, [
    ariaDescribedBy,
    elementRef,
    hotkeys,
    onCopy,
    onPaste,
    rangeDecorations,
    renderPlaceholder,
    schemaTypes,
    scrollSelectionIntoView,
    spellCheck,
  ])

  const handleToolBarOnMemberOpen = useCallback(
    (relativePath: Path) => {
      onItemOpen(path.concat(relativePath))
    },
    [onItemOpen, path],
  )

  // Always collapse toolbars at smaller container widths when in 'default' (document pane) FormBuilder instances
  const collapsibleToolbar = id === FORM_BUILDER_DEFAULT_ID

  const editableContent = (
    <div className={isFullscreen ? editableContentFullscreen : undefined}>
      <div
        className={clsx(
          toneClassName(readOnly ? 'transparent' : 'default'),
          editableWrapper,
          isFullscreen && editableWrapperFullscreen,
          isOneLine && editableWrapperOneLine,
        )}
      >
        <BoundaryElementProvider element={isFullscreen ? scrollElement : boundaryElement}>
          {editable}
        </BoundaryElementProvider>
      </div>
    </div>
  )

  return (
    <div
      className={clsx(toneClassName(), isOneLine ? rootOneLine : root)}
      data-fullscreen={isFullscreen}
      data-testid="pt-editor"
      ref={setRootElement}
    >
      {isActive && !hideToolbar && (
        <BoundaryElementProvider element={isFullscreen ? rootElement : boundaryElement}>
          <TooltipDelayGroupProvider>
            <ToolbarCard data-testid="pt-editor__toolbar-card">
              <Toolbar
                collapsible={collapsibleToolbar}
                hotkeys={hotkeys}
                isFullscreen={isFullscreen}
                onMemberOpen={handleToolBarOnMemberOpen}
                onToggleFullscreen={onToggleFullscreen}
                readOnly={readOnly}
              />
            </ToolbarCard>
          </TooltipDelayGroupProvider>
        </BoundaryElementProvider>
      )}

      <div className={clsx(toneClassName(readOnly ? 'transparent' : 'default'), editableCard)}>
        <ScrollContainer
          className={scroller}
          ref={setScrollElement}
          data-testid="pt-editor__scroller"
        >
          {/*
           * The presence cursors of other users register with the surrounding presence overlay
           * (the document pane's), which shows their avatar at the edge of this scroller when a
           * cursor is scrolled out of it. In fullscreen the editor is portaled out of the pane, so
           * it gets its own overlay inside the scroller instead.
           */}
          {isFullscreen ? <PresenceOverlay>{editableContent}</PresenceOverlay> : editableContent}
        </ScrollContainer>

        <div data-portal="" ref={setPortalElement} />
      </div>
    </div>
  )
}
