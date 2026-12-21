import {type ReleaseDocument} from '@sanity/client'
import {act, render, screen, waitFor, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {type ReactNode, useState} from 'react'
import {route, RouterProvider, type RouterState} from 'sanity/router'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {
  mockUseDocumentPairPermissions,
  useDocumentPairPermissionsMockReturn,
} from '../../../../../../test/mocks/useDocumentPairPermissions.mock'
import {setupVirtualListEnv} from '../../../../../../test/testUtils/setupVirtualListEnv'
import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {activeASAPRelease, archivedScheduledRelease} from '../../../__fixtures__/release.fixture'
import {mockUseDocumentVersions} from '../../../hooks/__tests__/__mocks__/useDocumentVersions.mock'
import {releasesUsEnglishLocaleBundle} from '../../../i18n'
import {getReleaseIdFromReleaseDocumentId} from '../../../util/getReleaseIdFromReleaseDocumentId'
import {ReleaseDocumentEditorPanel} from '../ReleaseDocumentEditorPanel'
import {findReleaseDocument, useReleaseDocumentSelection} from '../releaseDocumentSelection'
import {ReleaseSummary} from '../ReleaseSummary'
import {type DocumentInRelease} from '../types'
import {documentsInRelease} from './__mocks__/useBundleDocuments.mock'

// The editor itself is covered by the document editor's own tests. This stand-in shows what the
// panel renders it with, and the perspective it renders in.
vi.mock('../../../../../document-editor/DocumentEditor.lazy', async () => {
  const {usePerspective} = await import('../../../../perspective/usePerspective')
  return {
    default: function MockDocumentEditor(props: {
      documentId: string
      documentType: string
      features?: {perspectivePicker?: boolean}
    }) {
      const {selectedPerspectiveName} = usePerspective()
      return (
        <div
          data-testid="mock-document-editor"
          data-document-id={props.documentId}
          data-document-type={props.documentType}
          data-perspective={selectedPerspectiveName}
          data-perspective-picker={String(props.features?.perspectivePicker)}
        />
      )
    },
  }
})

vi.mock('../../components/ReleaseDocumentPreview', () => ({
  ReleaseDocumentPreview: vi.fn(({documentId}) => (
    <div data-testid={`document-preview-${documentId}`}>{documentId}</div>
  )),
}))

vi.mock('../../../../studio/components/navbar/search/components/SearchPopover')

vi.mock('../documentTable/useReleaseHistory', () => ({
  useReleaseHistory: vi.fn().mockReturnValue({documentsHistory: new Map()}),
}))

vi.mock('../../../../preview/streams/visibilityChange', async () => {
  const {EMPTY} = await import('rxjs')
  return {visibilityChange$: EMPTY}
})

vi.mock('../../../hooks/useDocumentVersions', () => ({
  useDocumentVersions: vi.fn(),
}))

vi.mock('../../../../store/grants/documentPairPermissions', () => ({
  useDocumentPairPermissions: vi.fn(() => useDocumentPairPermissionsMockReturn),
}))

const RELEASE_NAME = getReleaseIdFromReleaseDocumentId(activeASAPRelease._id)

const releaseRow = (publishedId: string, type: string): DocumentInRelease => ({
  ...documentsInRelease,
  memoKey: publishedId,
  document: {
    ...documentsInRelease.document,
    _id: `versions.${RELEASE_NAME}.${publishedId}`,
    _type: type,
  },
})

const documents = [releaseRow('article-1', 'article'), releaseRow('author-1', 'author')]

const router = route.create('/', [route.create('/:releaseId'), route.intents('/intents')])

/** A router that applies the navigations, so the selection round-trips through the URL. */
function StatefulRouter({children}: {children: ReactNode}) {
  const [state, setState] = useState<RouterState>({releaseId: RELEASE_NAME})
  return (
    <RouterProvider
      onNavigate={({path}) => setState(router.decode(path) ?? {})}
      router={router}
      state={state}
    >
      {children}
    </RouterProvider>
  )
}

/** The documents table and the editor panel, wired as the release detail page wires them. */
function ReleaseDocuments({release}: {release: ReleaseDocument}) {
  const {selectedDocumentId, selectDocument} = useReleaseDocumentSelection()
  return (
    <>
      <div style={{height: '400px'}}>
        <ReleaseSummary
          documents={documents}
          onEditDocument={selectDocument}
          release={release}
          selectedDocumentId={selectedDocumentId}
        />
      </div>
      <ReleaseDocumentEditorPanel
        document={
          release.state === 'active'
            ? findReleaseDocument(documents, selectedDocumentId)
            : undefined
        }
        onClose={() => selectDocument(undefined)}
        release={release}
      />
      <output data-testid="selected-document">{selectedDocumentId ?? ''}</output>
    </>
  )
}

async function renderTest(release: ReleaseDocument) {
  const wrapper = await createTestProvider({resources: [releasesUsEnglishLocaleBundle]})
  // oxlint-disable-next-line testing-library/no-unnecessary-act -- the panel suspends on the lazy editor
  await act(async () => {
    render(
      <StatefulRouter>
        <ReleaseDocuments release={release} />
      </StatefulRouter>,
      {wrapper},
    )
  })
  // oxlint-disable-next-line testing-library/prefer-find-by
  await waitFor(() => screen.getByTestId('document-table-card'), {timeout: 5000})
}

describe('ReleaseDocumentEditorPanel', () => {
  setupVirtualListEnv()

  beforeEach(() => {
    mockUseDocumentPairPermissions.mockReturnValue(useDocumentPairPermissionsMockReturn)
    mockUseDocumentVersions.mockReturnValue({data: [], versions: [], error: null, loading: false})
  })

  it('opens the document of a row in the editor panel, in the release perspective', async () => {
    await renderTest(activeASAPRelease)

    expect(screen.queryByTestId('release-document-editor-panel')).not.toBeInTheDocument()

    await userEvent.click(
      screen.getByTestId(`edit-document-button-versions.${RELEASE_NAME}.author-1`),
    )

    expect(screen.getByTestId('selected-document')).toHaveTextContent(
      `versions.${RELEASE_NAME}.author-1`,
    )
    const panel = screen.getByTestId('release-document-editor-panel')
    const editor = await within(panel).findByTestId('mock-document-editor')
    expect(editor).toHaveAttribute('data-document-id', 'author-1')
    expect(editor).toHaveAttribute('data-document-type', 'author')
    expect(editor).toHaveAttribute('data-perspective', RELEASE_NAME)
    expect(editor).toHaveAttribute('data-perspective-picker', 'false')
    expect(
      screen.getByTestId(`edit-document-button-versions.${RELEASE_NAME}.author-1`),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('switches to another document, and closes the panel', async () => {
    await renderTest(activeASAPRelease)

    await userEvent.click(
      screen.getByTestId(`edit-document-button-versions.${RELEASE_NAME}.author-1`),
    )
    await userEvent.click(
      screen.getByTestId(`edit-document-button-versions.${RELEASE_NAME}.article-1`),
    )

    expect(await screen.findByTestId('mock-document-editor')).toHaveAttribute(
      'data-document-id',
      'article-1',
    )

    await userEvent.click(screen.getByTestId('release-document-editor-panel-close'))

    expect(screen.queryByTestId('release-document-editor-panel')).not.toBeInTheDocument()
    expect(screen.getByTestId('selected-document')).toBeEmptyDOMElement()
  })

  it('keeps the link that opens the document in Structure', async () => {
    await renderTest(activeASAPRelease)

    expect(
      screen.getByTestId(`document-preview-versions.${RELEASE_NAME}.author-1`),
    ).toBeInTheDocument()
  })

  it('has no edit buttons for a release that is no longer active', async () => {
    await renderTest(archivedScheduledRelease)

    expect(screen.queryByTestId(/^edit-document-button-/)).not.toBeInTheDocument()
  })
})
