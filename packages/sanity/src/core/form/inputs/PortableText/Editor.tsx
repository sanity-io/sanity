import {
  type EditorSelection,
  PortableTextEditable,
  type PortableTextEditableProps,
  type RangeDecoration,
} from '@portabletext/editor'
import {type Path} from '@sanity/types'
import {
  BoundaryElementProvider,
  useBoundaryElement,
  useGlobalKeyDown,
  useLayer,
  useTheme_v2 as useThemeV2,
} from '@sanity/ui'
import {clsx} from 'clsx'
import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useCallback,
  useMemo,
  useState,
} from 'react'

import {TooltipDelayGroupProvider} from '../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {PresenceOverlay} from '../../../presence/overlay/PresenceOverlay'
import {type OnPasteFn, type PortableTextInputProps} from '../../types/inputProps'
import {useFormBuilder} from '../../useFormBuilder'
import {usePortableTextMemberSchemaTypes} from './contexts/PortableTextMemberSchemaTypes'
import {placeholderColorVar, placeholderWrapper} from './Editor.css'
import {
  EditableCard,
  EditableContent,
  EditableWrapper,
  Root,
  Scroller,
  ToolbarCard,
} from './Editor.styles'
import {type PortableTextInputHotkeys} from './hooks/useHotKeys'
import {useInitialSelection} from './hooks/useInitialSelection'
import {useScrollSelectionIntoView} from './hooks/useScrollSelectionIntoView'
import {useSpellCheck} from './hooks/useSpellCheck'
import {Toolbar} from './toolbar/Toolbar'

const noOutlineStyle = {outline: 'none'} as const

// The <FormBuilder> id that represents the default (document pane) form layout.
// This is used to determine whether this editor should apply document pane specific styling.
const FORM_BUILDER_DEFAULT_ID = 'root'

function PlaceholderWrapper(props: ComponentProps<'span'>) {
  const {className, style, ...rest} = props
  const {color} = useThemeV2()

  return (
    <span
      {...rest}
      className={clsx(placeholderWrapper, className)}
      style={
        {
          [placeholderColorVar]: color.input.default.enabled.placeholder,
          ...style,
        } as CSSProperties
      }
    />
  )
}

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
      <PlaceholderWrapper data-testid="pt-input-placeholder">
        {t('inputs.portable-text.empty-placeholder')}
      </PlaceholderWrapper>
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

    return (
      <PortableTextEditable
        // Stable CSS hook for styling the Portable Text editable area. Public contract: do not rename or remove.
        data-sanity-portable-text-editable=""
        {...editableProps}
      />
    )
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
    <EditableContent $isFullscreen={isFullscreen}>
      <EditableWrapper
        $isFullscreen={isFullscreen}
        $isOneLine={isOneLine}
        tone={readOnly ? 'transparent' : 'default'}
      >
        <BoundaryElementProvider element={isFullscreen ? scrollElement : boundaryElement}>
          {editable}
        </BoundaryElementProvider>
      </EditableWrapper>
    </EditableContent>
  )

  return (
    <Root
      data-fullscreen={isFullscreen}
      data-testid="pt-editor"
      // Stable CSS hook for styling the Portable Text editor root. Public contract: do not rename or remove.
      data-sanity-portable-text-editor=""
      ref={setRootElement}
      $isOneLine={isOneLine}
    >
      {isActive && !hideToolbar && (
        <BoundaryElementProvider element={isFullscreen ? rootElement : boundaryElement}>
          <TooltipDelayGroupProvider>
            <ToolbarCard
              data-testid="pt-editor__toolbar-card"
              // Stable CSS hook for styling the Portable Text toolbar. Public contract: do not rename or remove.
              data-sanity-portable-text-toolbar=""
              shadow={1}
            >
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

      <EditableCard flex={1} tone={readOnly ? 'transparent' : 'default'}>
        <Scroller
          ref={setScrollElement}
          data-testid="pt-editor__scroller"
          // Stable CSS hook for styling the Portable Text scroller. Public contract: do not rename or remove.
          data-sanity-portable-text-scroller=""
        >
          {/*
           * The presence cursors of other users register with the surrounding presence overlay
           * (the document pane's), which shows their avatar at the edge of this scroller when a
           * cursor is scrolled out of it. In fullscreen the editor is portaled out of the pane, so
           * it gets its own overlay inside the scroller instead.
           */}
          {isFullscreen ? <PresenceOverlay>{editableContent}</PresenceOverlay> : editableContent}
        </Scroller>

        <div data-portal="" ref={setPortalElement} />
      </EditableCard>
    </Root>
  )
}
