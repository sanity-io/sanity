import {JsonInspector} from '@rexxars/react-json-inspector'
import {defineType, type ObjectSchemaType, type ValidationMarker} from '@sanity/types'
import {type ReactNode} from 'react'
import {createSchema} from 'sanity'
import {DocumentActionsStateContext, DocumentPaneContext} from 'sanity/_singletons'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {KitRoot, type KitRootProps} from '../../../../kit'
import {type ResolvedAction} from '../../../components/RenderActionCollectionState'
import {type DocumentPaneContextValue} from '../DocumentPaneContext'
import {JSONInspectorWrapper} from '../inspectDialog/InspectDialog.styles'
import {ValidationInspector} from '../inspectors/validation/ValidationInspector'
import {DocumentStatusBarActions} from '../statusBar/DocumentStatusBarActions'
import {AnimatedStatusIcon} from '../statusBar/DocumentStatusPulse/AnimatedStatusIcon'
import {DocumentStatusPulse} from '../statusBar/DocumentStatusPulse/DocumentStatusPulse'
import {RevisionStatusLine} from '../statusBar/RevisionStatusLine'
import {Root} from '../timeline/timeline.styled'

const schema = createSchema({
  name: 'default',
  types: [
    defineType({
      name: 'author',
      type: 'document',
      fields: [
        {name: 'name', type: 'string', title: 'Name'},
        {name: 'bio', type: 'text', title: 'Biography'},
      ],
    }),
  ],
})

function getAuthorType(): ObjectSchemaType {
  const type = schema.get('author')
  if (type?.jsonType !== 'object') throw new Error('author is not an object type')
  return type
}

const SCHEMES: Array<NonNullable<KitRootProps['scheme']>> = ['light', 'dark']

const DOCUMENT = {
  _id: 'doc-1',
  _type: 'author',
  _createdAt: '2026-11-01T08:00:00Z',
  _updatedAt: '2026-11-01T09:00:00Z',
  _rev: 'rev-1',
}

function noop() {}

/** A complete pane context for a connected, ready document, with the fields a test needs replaced. */
function createPaneValue(
  overrides: Partial<DocumentPaneContextValue> = {},
): DocumentPaneContextValue {
  return {
    actions: null,
    activeViewId: null,
    badges: null,
    changesOpen: false,
    closeInspector: noop,
    collapsedFieldSets: undefined,
    collapsedPaths: undefined,
    compareValue: null,
    connectionState: 'connected',
    syncState: 'synced',
    displayed: DOCUMENT,
    documentId: 'doc-1',
    documentIdRaw: 'doc-1',
    documentType: 'author',
    editState: {
      id: 'doc-1',
      type: 'author',
      transactionSyncLock: null,
      liveEdit: false,
      liveEditSchemaType: false,
      ready: true,
      draft: {...DOCUMENT, _id: 'drafts.doc-1'},
      published: DOCUMENT,
      version: null,
      release: undefined,
      scopeId: undefined,
    },
    fieldActions: [],
    focusPath: [],
    hasUpstreamVersion: false,
    index: 0,
    inspectOpen: false,
    inspector: null,
    inspectors: [],
    menuItemGroups: [],
    onBlur: noop,
    onChange: noop,
    onFocus: noop,
    onHistoryClose: noop,
    onHistoryOpen: noop,
    onInspectClose: noop,
    onMenuAction: noop,
    onPaneClose: noop,
    onPathOpen: noop,
    onSetActiveFieldGroup: noop,
    onSetCollapsedPath: noop,
    onSetCollapsedFieldSet: noop,
    maximized: false,
    openInspector: noop,
    openPath: [],
    paneKey: 'document',
    ready: true,
    schemaType: getAuthorType(),
    setTimelineRange: noop,
    setIsDeleting: noop,
    targetDocumentState: {status: 'resolving'},
    timelineError: null,
    title: null,
    validation: [],
    value: {...DOCUMENT, name: ''},
    views: [],
    formState: null,
    // oxlint-disable-next-line no-deprecated -- the context type still requires it
    selectedReleaseId: undefined,
    isDeleting: false,
    isDeleted: false,
    isPermissionsLoading: false,
    unstable_languageFilter: [],
    revisionId: null,
    revisionNotFound: false,
    lastNonDeletedRevId: null,
    lastRevisionDocument: null,
    ...overrides,
  }
}

function Harness(props: {
  children: ReactNode
  pane?: DocumentPaneContextValue
  scheme: NonNullable<KitRootProps['scheme']>
}) {
  return (
    <TestWrapper schemaTypes={[]}>
      <KitRoot scheme={props.scheme}>
        <DocumentPaneContext value={props.pane ?? createPaneValue()}>
          {props.children}
        </DocumentPaneContext>
      </KitRoot>
    </TestWrapper>
  )
}

const ACTIONS: ResolvedAction[] = [
  {label: 'Publish', onHandle: vi.fn(), action: 'publish', shortcut: 'Ctrl+Alt+P'},
  {label: 'Duplicate', onHandle: vi.fn(), action: 'duplicate'},
  {label: 'Delete', onHandle: vi.fn(), action: 'delete', tone: 'critical'},
]

const MARKERS: ValidationMarker[] = [
  {level: 'error', message: 'Name is required', path: ['name']},
  {level: 'warning', message: 'Consider a longer biography', path: ['bio']},
  {level: 'info', message: 'Names are shown on the byline', path: ['name']},
]

describe.each(SCHEMES)('document pane chrome (%s)', (scheme) => {
  it('renders the footer actions as a primary button and an actions menu', async () => {
    await render(
      <Harness scheme={scheme}>
        <DocumentActionsStateContext.Provider value={ACTIONS}>
          <DocumentStatusBarActions />
        </DocumentActionsStateContext.Provider>
      </Harness>,
    )

    const publish = page.getByTestId('action-publish')
    await expect.element(publish).toBeVisible()
    const style = getComputedStyle(publish.element())
    expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')

    await userEvent.click(page.getByTestId('action-menu-button').element())
    await expect.element(page.getByRole('menuitem', {name: 'Duplicate'})).toBeVisible()
    await expect.element(page.getByRole('menuitem', {name: 'Delete'})).toBeVisible()
  })

  it('animates the saved and syncing status icon with a rotating group', async () => {
    await render(
      <Harness scheme={scheme}>
        <DocumentStatusPulse status="syncing" />
      </Harness>,
    )

    await expect.element(page.getByTestId('pane-footer-document-status-pulse')).toBeVisible()
    const group = document.querySelector('[data-sanity-icon="animated-status-icon"] g g')
    expect(group).not.toBeNull()
    const style = getComputedStyle(group!)
    expect(style.animationName).not.toBe('none')
    expect(style.animationDuration).toBe('1s')
    expect(style.animationIterationCount).toBe('infinite')
    expect(style.transformOrigin).not.toBe('')
  })

  it('stops rotating when the icon shows pending changes', async () => {
    await render(
      <Harness scheme={scheme}>
        <div data-testid="changes-icon">
          <AnimatedStatusIcon status="changes" />
        </div>
      </Harness>,
    )

    const group = document.querySelector('[data-sanity-icon="animated-status-icon"] g g')
    expect(getComputedStyle(group!).animationName).toBe('none')
  })

  it('emphasises the date of a revision in the status line', async () => {
    await render(
      <Harness scheme={scheme}>
        <RevisionStatusLine />
      </Harness>,
    )

    const date = page.getByText(/Nov 1, 2026/)
    await expect.element(date).toBeVisible()
    const emphasis = getComputedStyle(date.element())
    expect(emphasis.fontWeight).toBe('500')
    expect(emphasis.fontStyle).toBe('normal')
    expect(emphasis.color).not.toBe(getComputedStyle(date.element().parentElement!).color)
  })

  it('shows every validation marker as a toned card with its path', async () => {
    await render(
      <Harness pane={createPaneValue({validation: MARKERS})} scheme={scheme}>
        <ValidationInspector onClose={vi.fn()} documentId="doc-1" documentType="author" />
      </Harness>,
    )

    const error = page.getByRole('button', {name: /Name is required/})
    const warning = page.getByRole('button', {name: /Consider a longer biography/})
    const info = page.getByRole('button', {name: /Names are shown on the byline/})
    await expect.element(error).toBeVisible()
    await expect.element(warning).toBeVisible()
    await expect.element(info).toBeVisible()

    const colors = [error, warning, info].map((card) => getComputedStyle(card.element()).color)
    expect(new Set(colors).size).toBe(3)
    expect(error.element().textContent).toContain('Name')
  })

  it('fades the timeline in once it is visible', async () => {
    await render(
      <Harness scheme={scheme}>
        <Root $visible={false} data-testid="hidden-timeline">
          Hidden
        </Root>
        <Root $visible data-testid="visible-timeline">
          Visible
        </Root>
      </Harness>,
    )

    const hidden = getComputedStyle(page.getByTestId('hidden-timeline').element())
    expect(hidden.opacity).toBe('0')
    expect(hidden.pointerEvents).toBe('none')
    const visible = getComputedStyle(page.getByTestId('visible-timeline').element())
    expect(visible.opacity).toBe('1')
    expect(visible.pointerEvents).toBe('auto')
  })

  it('styles the third-party JSON inspector from the theme', async () => {
    await render(
      <Harness scheme={scheme}>
        <JSONInspectorWrapper>
          <JsonInspector
            data={{name: 'Ada', age: 36, active: true}}
            isExpanded={() => true}
            onClick={() => undefined}
          />
        </JSONInspectorWrapper>
      </Harness>,
    )

    const key = document.querySelector(
      '.json-inspector__leaf:not(.json-inspector__leaf_root) .json-inspector__key',
    )
    const string = document.querySelector('.json-inspector__value_string')
    const number = document.querySelector('.json-inspector__value_number')
    expect(key).not.toBeNull()
    expect(string).not.toBeNull()
    const keyStyle = getComputedStyle(key!)
    expect(keyStyle.fontSize).toBe('13px')
    expect(keyStyle.fontFamily).toMatch(/mono/i)
    expect(keyStyle.color).not.toBe(getComputedStyle(string!).color)
    expect(getComputedStyle(number!).color).not.toBe(getComputedStyle(string!).color)
  })
})
