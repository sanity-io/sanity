import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, type MouseEvent, type ReactNode} from 'react'
import {useTranslation} from 'sanity/i18n'

import {usePane} from '../../../../components/pane/usePane'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureLocaleNamespace} from '../../../../i18n'
import {useResolvedPanesList} from '../../../../structureResolvers/useResolvedPanesList'
import {textStyles} from '../../textStyles'
import {useDocumentPane} from '../../useDocumentPane'
import {useDocumentTitle} from '../../useDocumentTitle'
import {type DocumentTitleField, useDocumentTitleField} from '../useDocumentTitleField'
import {DocumentHeaderBreadcrumb} from './DocumentHeaderBreadcrumb'

const styles = stylex.create({
  titleBox: {
    maxWidth: '100%',
    width: 'fit-content',
  },
  pressArea: {
    appearance: 'none',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    borderWidth: 0,
    borderRadius: primitives['--sanity-radius-2'],
    color: 'inherit',
    cursor: 'pointer',
    font: 'inherit',
    margin: 0,
    maxWidth: '100%',
    minWidth: 0,
    padding: 0,
    textAlign: 'start',
    outline: 'none',
    boxShadow: {
      'default': null,
      ':focus-visible': `0 0 0 ${semantic['--sanity-focus-ring-width']} ${semantic['--sanity-color-focus-ring']}`,
    },
  },
})

export function DocumentHeaderTitle(): React.JSX.Element {
  const {connectionState, schemaType, title, value: documentValue, index} = useDocumentPane()
  const {paneDataItems} = useResolvedPanesList()
  const {title: documentTitle, error} = useDocumentTitle()
  const subscribed = Boolean(documentValue)
  const titleField = useDocumentTitleField()

  const {t} = useTranslation(structureLocaleNamespace)

  const hasMaximizedPane = useMemo(
    () => paneDataItems.some((paneData) => paneData.maximized),
    [paneDataItems],
  )

  if (connectionState === 'connecting' && !subscribed) {
    return <></>
  }

  // A structure-builder pane title is not the document preview title.
  if (title) {
    return <>{title}</>
  }

  if (!documentValue) {
    return (
      <FocusableDocumentTitle titleField={titleField}>
        {t('panes.document-header-title.new.text', {
          schemaType: schemaType?.title || schemaType?.name,
        })}
      </FocusableDocumentTitle>
    )
  }

  if (error) {
    return <>{t('panes.document-header-title.error.text', {error: error})}</>
  }

  return (
    <>
      {hasMaximizedPane ? (
        <DocumentHeaderBreadcrumb paneDataItems={paneDataItems} currentPaneIndex={index} />
      ) : (
        <FocusableDocumentTitle titleField={titleField}>
          {documentTitle || (
            <span {...stylex.props(textStyles.muted)}>
              {t('panes.document-header-title.untitled.text')}
            </span>
          )}
        </FocusableDocumentTitle>
      )}
    </>
  )
}

/**
 * Without an editable title field (no single field sets the title, or the
 * form is read-only) the header title stays plain text.
 */
function FocusableDocumentTitle(props: {titleField: DocumentTitleField; children: ReactNode}) {
  const {titleField, children} = props
  if (!titleField.editable) return children
  return <TitleFieldButton focus={titleField.focus}>{children}</TitleFieldButton>
}

/**
 * Wraps the title in a real button so it is keyboard operable, drawn as text:
 * the header title is not a toolbar control. A collapsed pane still uses the
 * title click to expand, so the button is only rendered while the pane is open.
 */
function TitleFieldButton(props: {focus: () => void; children: ReactNode}) {
  const {focus, children} = props
  const {activeViewId, views} = useDocumentPane()
  const {collapsed} = usePane()
  const {setView} = usePaneRouter()

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      // The pane header collapses when its title card is clicked.
      event.stopPropagation()

      const activeView = views.find((view) => view.id === activeViewId) ?? views[0]
      const formViewIndex = views.findIndex((view) => view.type === 'form')
      if (activeView && activeView.type !== 'form' && formViewIndex !== -1) {
        const formViewId = views[formViewIndex]?.id
        setView(formViewIndex === 0 ? null : (formViewId ?? null))
      }

      focus()
    },
    [activeViewId, focus, setView, views],
  )

  const handleMouseDown = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    // Leave focus where it is until the title field mounts and takes it.
    event.preventDefault()
  }, [])

  if (collapsed) {
    return children
  }

  // Sized to the title, so a click beside it still collapses the pane.
  return (
    <HStack as="span" align="center" xstyle={styles.titleBox}>
      <button
        {...stylex.props(styles.pressArea)}
        data-testid="document-pane-title-field"
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        type="button"
      >
        {/* A button is an atomic inline box, so the header's own ellipsis cannot reach into
        it, and the text truncates inside the button instead. */}
        <Text
          as="span"
          type="supporting"
          color="inherit"
          weight="semibold"
          maxLines={1}
          hasTruncateTooltip={false}
        >
          {children}
        </Text>
      </button>
    </HStack>
  )
}
