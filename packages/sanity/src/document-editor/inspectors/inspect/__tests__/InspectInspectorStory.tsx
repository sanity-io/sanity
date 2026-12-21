import {type SanityDocument} from '@sanity/types'
import {Card} from '@sanity/ui'
import {DocumentPaneContext} from 'sanity/_singletons'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {type DocumentEditorContextValue} from '../../../hooks/useDocumentEditor'
import {InspectInspector} from '../InspectInspector'

const NOOP = () => undefined
const FRAME_STYLE = {width: 420, height: 560}

const DOCUMENT = {
  _id: 'drafts.book-1',
  _type: 'book',
  _rev: 'rev-1',
  _createdAt: '2025-01-02T12:00:00Z',
  _updatedAt: '2025-01-03T08:30:00Z',
  title: 'The inspector demo',
  publicationYear: 2026,
  reviews: [
    {_key: 'review-1', _type: 'review', title: 'A great read'},
    {_key: 'review-2', _type: 'review', title: 'Would inspect again'},
  ],
  translations: {no: 'Inspektørdemo', se: 'Inspektörsdemo'},
} satisfies Partial<SanityDocument>

const DOCUMENT_PANE: Partial<DocumentEditorContextValue> = {
  displayed: DOCUMENT,
  paneKey: 'story-pane',
  value: DOCUMENT,
}

/**
 * Chromatic sentinel for the "Inspect" document inspector, framed at the inspector panel width:
 * the header with the Parsed / Raw JSON tabs, the search input and the expanded JSON tree of a
 * fixture document. It shows the Parsed tab only: the tab is a stored preference of the current
 * user, which a story cannot set, so it opens on the default.
 */
export function InspectInspectorStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <DocumentPaneContext value={DOCUMENT_PANE as DocumentEditorContextValue}>
        <Card border style={FRAME_STYLE}>
          <InspectInspector documentId="book-1" documentType="book" onClose={NOOP} />
        </Card>
      </DocumentPaneContext>
    </TestWrapper>
  )
}
