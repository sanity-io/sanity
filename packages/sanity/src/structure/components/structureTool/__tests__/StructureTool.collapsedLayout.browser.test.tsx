import {configure} from '@chromatic-com/vitest'
import {defineArrayMember, defineField, defineType, type ObjectSchemaType} from '@sanity/types'
import noop from 'lodash-es/noop.js'
import {type EditStateFor, type PluginOptions, type SanityDocument, useSchema} from 'sanity'
import {DocumentPaneContext} from 'sanity/_singletons'
import {route, RouterProvider} from 'sanity/router'
import {Text} from 'ui5'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {useFormState} from '../../../../core/form/store/useFormState'
import {StudioLayoutComponent} from '../../../../core/studio/StudioLayoutComponent'
import {EMPTY_ARRAY} from '../../../../core/util/empty'
import {type DocumentPaneContextValue} from '../../../panes/document/DocumentPaneContext'
import {DocumentPanel} from '../../../panes/document/documentPanel/DocumentPanel'
import {structureTool} from '../../../structureTool'
import {Pane} from '../../pane/Pane'
// Scroll offsets and an open menu are what this file asserts, not a visual baseline
configure({disableAutoSnapshot: true})

// The document pane reads and writes through the document store, which needs a dataset. The layout
// under test is the pane's `Pane` and `DocumentPanel`, so the pane renders those around a real form
vi.mock('../../../panes/document/pane', () => ({default: DocumentPaneLayout}))

// The status bar's actions need the document store too; the footer around it is what's under test
vi.mock('../../../panes/document/statusBar/DocumentStatusBar', () => ({
  DocumentStatusBar: () => <Text>Document footer</Text>,
}))

const track = defineArrayMember({
  type: 'object',
  name: 'track',
  fields: [defineField({name: 'name', type: 'string'})],
  preview: {select: {title: 'name'}},
})

const playlist = defineType({
  name: 'playlist',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string'}),
    defineField({name: 'description', type: 'text', rows: 8}),
    defineField({name: 'tracks', type: 'array', of: [track]}),
  ],
})

const schemaTypes = [playlist]

const DOCUMENT_ID = 'playlist-1'

const playlistDocument: SanityDocument = {
  _id: `drafts.${DOCUMENT_ID}`,
  _type: 'playlist',
  _createdAt: '2025-01-02T12:00:00Z',
  _updatedAt: '2025-01-03T12:00:00Z',
  _rev: 'rev-1',
  name: 'Road trip',
  description: 'Songs for the long drive.',
  tracks: Array.from({length: 80}, (_, index) => ({
    _key: `track-${index}`,
    _type: 'track',
    name: `Track ${index + 1}`,
  })),
}

const editState: EditStateFor = {
  id: DOCUMENT_ID,
  type: 'playlist',
  transactionSyncLock: null,
  draft: playlistDocument,
  published: null,
  version: null,
  liveEdit: false,
  liveEditSchemaType: false,
  ready: true,
  release: undefined,
  scopeId: undefined,
}

function DocumentPaneLayout({paneKey}: {paneKey: string}) {
  const schemaType = useSchema().get('playlist') as ObjectSchemaType
  const formState = useFormState({
    schemaType,
    documentValue: playlistDocument,
    comparisonValue: null,
    focusPath: EMPTY_ARRAY,
    openPath: EMPTY_ARRAY,
    collapsedPaths: undefined,
    collapsedFieldSets: undefined,
    fieldGroupState: undefined,
    presence: EMPTY_ARRAY,
    validation: EMPTY_ARRAY,
    perspective: 'drafts',
    hasUpstreamVersion: false,
    hasBaseVariant: false,
  })

  const value: Partial<DocumentPaneContextValue> = {
    activeViewId: 'form',
    views: [{id: 'form', type: 'form', title: 'Editor'}],
    inspector: null,
    documentId: DOCUMENT_ID,
    documentType: 'playlist',
    schemaType,
    connectionState: 'connected',
    ready: true,
    value: playlistDocument,
    displayed: playlistDocument,
    editState,
    formState,
    syncState: 'synced',
    targetDocumentState: {status: 'resolving'},
    permissions: {granted: true, reason: ''},
    // Skips the banners, which query the releases and document stores
    isPermissionsLoading: true,
    collapsedFieldSets: undefined,
    collapsedPaths: undefined,
    compareValue: null,
    fieldActions: EMPTY_ARRAY,
    focusPath: EMPTY_ARRAY,
    openPath: EMPTY_ARRAY,
    hasUpstreamVersion: false,
    validation: EMPTY_ARRAY,
    onChange: noop,
    onBlur: noop,
    onFocus: noop,
    onPathOpen: noop,
    onSetActiveFieldGroup: noop,
    onSetCollapsedFieldSet: noop,
    onSetCollapsedPath: noop,
  }

  return (
    <DocumentPaneContext value={value as DocumentPaneContextValue}>
      <Pane id={paneKey} flex={2.5} minWidth={320}>
        <DocumentPanel headerHeight={null} rootElement={null} setActionsBoxElement={noop} />
      </Pane>
    </DocumentPaneContext>
  )
}

// The default navbar needs most of the studio's stores; the tool area below it is under test
function TestNavbar() {
  return <div style={{flexShrink: 0, height: 49}} />
}

const plugins: PluginOptions[] = [
  {name: 'test-navbar', studio: {components: {navbar: TestNavbar}}},
  structureTool({structure: (S) => S.document().documentId(DOCUMENT_ID).schemaType('playlist')}),
]

const workspaceOptions = {
  tasks: {enabled: false},
  form: {arrays: {collapseItems: {enabled: false}}},
}

const router = route.create('/', [route.intents('/intent')])
const routerState = {tool: 'structure', structure: {}}

function trackRowsOnScreen() {
  const rows = window.document.querySelectorAll('[data-testid="field-tracks"] [data-index]')
  const footerTop =
    window.document
      .querySelector<HTMLElement>('[data-testid="pane-footer"]')
      ?.getBoundingClientRect().top ?? window.innerHeight

  return Array.from(rows).filter((row) => {
    const {top, bottom} = row.getBoundingClientRect()
    return bottom > 0 && top < footerTop && bottom <= footerTop
  })
}

describe('StructureTool in the collapsed layout', () => {
  // On a phone-width screen the structure layout collapses and the studio's tool frame scrolls
  // it. The document panel's scroller is what array virtualization listens to and what popovers
  // use as their boundary, so it has to grow with the form rather than stay one screen tall.
  it('keeps the footer pinned while scrolling and opens menus below the first screen', async () => {
    await page.viewport(390, 664)
    await render(
      <TestWrapper schemaTypes={schemaTypes} plugins={plugins} workspaceOptions={workspaceOptions}>
        <RouterProvider router={router} state={routerState} onNavigate={noop}>
          <div style={{display: 'flex', height: '100vh'}}>
            <div style={{flex: 1, minWidth: 0}}>
              <StudioLayoutComponent />
            </div>
          </div>
        </RouterProvider>
      </TestWrapper>,
    )

    const name = page.getByRole('textbox', {name: 'Name'})
    await expect.element(name).toHaveValue('Road trip')
    const toolFrame = window.document.querySelector<HTMLElement>('[data-ui="ToolFrame"]')!
    expect(toolFrame.querySelector('[data-ui="PaneLayout"]')).toHaveAttribute('data-collapsed')
    const footer = toolFrame.querySelector<HTMLElement>('[data-testid="pane-footer"]')!
    const footerBottom = footer.getBoundingClientRect().bottom

    await userEvent.wheel(name, {delta: {y: 2000}})

    await expect.poll(() => trackRowsOnScreen().length).toBeGreaterThan(4)
    await expect.poll(() => footer.getBoundingClientRect().bottom).toBe(footerBottom)
    expect(footer.getBoundingClientRect().bottom).toBe(window.innerHeight)

    const rows = trackRowsOnScreen()
    const row = rows[Math.floor(rows.length / 2)]
    const menuButton = row.querySelector<HTMLElement>('[data-testid="array-item-menu-button"]')!
    await userEvent.click(menuButton)

    await expect.element(page.getByRole('menuitem', {name: 'Remove'})).toBeVisible()

    await userEvent.keyboard('{Escape}')
    toolFrame.scrollTop = toolFrame.scrollHeight
    await expect
      .poll(() => {
        const lastRow = toolFrame.querySelector<HTMLElement>(
          '[data-testid="field-tracks"] [data-index="79"]',
        )
        return (
          lastRow !== null &&
          lastRow.getBoundingClientRect().bottom <= footer.getBoundingClientRect().top
        )
      })
      .toBe(true)
  })
})
