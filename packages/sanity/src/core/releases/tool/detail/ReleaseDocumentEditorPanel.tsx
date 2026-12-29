import {CloseIcon} from '@sanity/icons/Close'
import {Card} from '@sanity/ui'
import {type CSSProperties, lazy, Suspense} from 'react'
import {Box, Flex, Text} from 'ui5'

import {Button} from '../../../../ui-components/button/Button'
import {LoadingBlock} from '../../../components/loadingBlock/LoadingBlock'
import {Resizable} from '../../../components/resizer/Resizable'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {getPublishedId} from '../../../util/draftUtils'
import {releasesLocaleNamespace} from '../../i18n'
import {type DocumentInRelease} from './types'

// The only edge from src/core into src/document-editor, and it must stay a dynamic import: the
// editor is loaded once a document is opened, never with the releases tool
const DocumentEditor = lazy(() => import('../../../../document-editor/DocumentEditor.lazy'))

const EDITOR_FEATURES = {perspectivePicker: true}

// The editor's pane fills its container, so the card needs a definite height for the form to scroll
const CARD_STYLE: CSSProperties = {flexDirection: 'column', height: '100%'}

interface ReleaseDocumentEditorPanelProps {
  /** The row of the version to edit. Nothing renders without one. */
  document: DocumentInRelease | undefined
  onClose: () => void
}

/**
 * The editor of a document version in the release, beside the documents table of the release
 * detail page. It follows the studio's perspective, as Structure does: opening a document selects
 * the release, and the version's variant, as the studio's perspective, so the header's perspective
 * picker and variant menu switch the version the panel shows.
 *
 * @internal
 */
export function ReleaseDocumentEditorPanel({document, onClose}: ReleaseDocumentEditorPanelProps) {
  const {t} = useTranslation(releasesLocaleNamespace)

  if (!document) return null

  const {_id: versionId, _type: documentType} = document.document

  return (
    <Resizable
      data-testid="release-document-editor-panel"
      initialWidth={560}
      maxWidth={1200}
      minWidth={360}
      resizerPosition="left"
    >
      <Card borderLeft display="flex" style={CARD_STYLE}>
        <Flex alignItems="center" borderBottom gap={2} paddingX={3} paddingY={2}>
          <Box flexGrow={1}>
            <Text size={1} weight="medium" as="div" trim={true}>
              {t('document-editor-panel.title')}
            </Text>
          </Box>
          <Button
            aria-label={t('document-editor-panel.close')}
            data-testid="release-document-editor-panel-close"
            icon={CloseIcon}
            mode="bleed"
            onClick={onClose}
            tooltipProps={{content: t('document-editor-panel.close')}}
          />
        </Flex>
        <Flex flexBasis="0%" flexDirection="column" flexGrow={1} style={{minHeight: 0}}>
          <Suspense fallback={<LoadingBlock fill title={t('document-editor-panel.loading')} />}>
            <DocumentEditor
              key={versionId}
              documentId={getPublishedId(versionId)}
              documentType={documentType}
              features={EDITOR_FEATURES}
              onClose={onClose}
            />
          </Suspense>
        </Flex>
      </Card>
    </Resizable>
  )
}
