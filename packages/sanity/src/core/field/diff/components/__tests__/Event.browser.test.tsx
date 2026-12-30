import {Card, Text} from '@sanity/ui'
import {VStack} from 'ui5'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {isShown, settleOpenTooltip} from '../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {LocaleProvider} from '../../../../i18n/components/LocaleProvider'
import {
  type CreateDocumentVersionEvent,
  type DeleteDocumentVersionEvent,
  type EditDocumentVersionEvent,
  type PublishDocumentVersionEvent,
} from '../../../../store/events/types'
import {Event} from '../Event'

const CONTENT_AGENT = 'urn:io.sanity:oauth-client:oc-content-agent'
const DELETED_APP = 'urn:io.sanity:oauth-client:oc-deleted'

const LOOKUP_PATH = '/auth/oauth/clients/batch'

const requestUrl = (input: RequestInfo | URL) =>
  input instanceof Request ? input.url : String(input)

/** Answers the SDK's app name lookups and records each request. */
function stubLookups() {
  const originalFetch = globalThis.fetch
  const lookups: string[] = []
  vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    const url = requestUrl(input)
    if (url.includes(LOOKUP_PATH)) {
      lookups.push(url)
      return Promise.resolve(
        Response.json({
          data: [{id: CONTENT_AGENT, type: 'oauth-client', displayName: 'Content Agent'}],
          omitted: [{id: DELETED_APP, reason: 'not_found'}],
        }),
      )
    }
    return originalFetch(input, init)
  })
  return lookups
}

// Fixed past timestamps: `useRelativeTime` renders dates in another year as a
// plain date and never schedules a refresh. `doug` is the mock workspace's
// current user, the only id the mock client can resolve to a name.
const TIMESTAMP = '2020-06-15T12:00:00.000Z'

const EDIT_EVENT: EditDocumentVersionEvent = {
  type: 'editDocumentVersion',
  id: 'edit-1',
  timestamp: TIMESTAMP,
  author: 'doug',
  documentVariantType: 'draft',
  documentId: 'article-1',
  contributors: ['doug'],
  revisionId: 'rev-2',
  transactions: [
    {type: 'editTransaction', author: 'doug', timestamp: TIMESTAMP, revisionId: 'rev-2'},
  ],
}

const CREATE_EVENT: CreateDocumentVersionEvent = {
  type: 'createDocumentVersion',
  id: 'create-1',
  timestamp: '2020-06-14T12:00:00.000Z',
  author: 'doug',
  documentVariantType: 'draft',
  documentId: 'article-1',
  versionId: 'drafts.article-1',
  versionRevisionId: 'rev-1',
}

const PUBLISH_EVENT: PublishDocumentVersionEvent = {
  type: 'publishDocumentVersion',
  id: 'publish-1',
  timestamp: '2020-06-16T12:00:00.000Z',
  author: 'doug',
  documentVariantType: 'published',
  documentId: 'article-1',
  revisionId: 'rev-3',
  versionId: 'drafts.article-1',
  publishCause: 'document.publish',
}

const DISCARD_EVENT: DeleteDocumentVersionEvent = {
  type: 'deleteDocumentVersion',
  id: 'discard-1',
  timestamp: '2020-06-17T12:00:00.000Z',
  author: 'doug',
  documentVariantType: 'draft',
  documentId: 'article-1',
  versionId: 'drafts.article-1',
  versionRevisionId: 'rev-4',
}

const APP_EDIT_EVENT: EditDocumentVersionEvent = {
  ...EDIT_EVENT,
  id: 'edit-app',
  actor: CONTENT_AGENT,
  transactions: [{...EDIT_EVENT.transactions[0], actor: CONTENT_AGENT}],
}

const UNKNOWN_APP_EDIT_EVENT: EditDocumentVersionEvent = {
  ...EDIT_EVENT,
  id: 'edit-unknown-app',
  actor: DELETED_APP,
  transactions: [{...EDIT_EVENT.transactions[0], actor: DELETED_APP}],
}

const GROUPED_EDIT_EVENT: EditDocumentVersionEvent = {
  ...EDIT_EVENT,
  id: 'edit-grouped',
  contributors: ['other-user', 'doug'],
  author: 'other-user',
  transactions: [
    {type: 'editTransaction', author: 'other-user', timestamp: TIMESTAMP, revisionId: 'rev-3'},
    {...EDIT_EVENT.transactions[0], actor: CONTENT_AGENT},
  ],
}

const APP_PUBLISH_EVENT: PublishDocumentVersionEvent = {...PUBLISH_EVENT, actor: CONTENT_AGENT}

const ACTOR_ATTRIBUTION = {actorAttribution: {enabled: true}}

const openTooltipText = () =>
  Array.from(document.querySelectorAll('[data-ui="Tooltip"]'))
    .filter(isShown)
    .map((tooltip) => tooltip.textContent)

function EventRow({
  label,
  testId,
  children,
}: {
  label: string
  testId: string
  children: React.ReactNode
}) {
  return (
    <VStack gap={2} data-testid={testId}>
      <Text muted size={1} weight="medium">
        {label}
      </Text>
      {children}
    </VStack>
  )
}

// `TestWrapper` mounts no locale provider, and the relative / absolute date
// formatters read the current locale.
function EventHarness() {
  return (
    <TestWrapper schemaTypes={[]}>
      <LocaleProvider>
        <Card padding={4} style={{maxWidth: 420}}>
          <VStack gap={5}>
            <EventRow label="editDocumentVersion, changes-by tooltip" testId="event-edit">
              <Event event={EDIT_EVENT} showChangesBy="tooltip" />
            </EventRow>
            <EventRow label="createDocumentVersion" testId="event-create">
              <Event event={CREATE_EVENT} showChangesBy="tooltip" />
            </EventRow>
            <EventRow label="publishDocumentVersion, no release" testId="event-publish">
              <Event event={PUBLISH_EVENT} showChangesBy="tooltip" />
            </EventRow>
            <EventRow label="deleteDocumentVersion" testId="event-discard">
              <Event event={DISCARD_EVENT} showChangesBy="tooltip" />
            </EventRow>
            <EventRow label="editDocumentVersion, changes-by inline" testId="event-edit-inline">
              <Event event={EDIT_EVENT} showChangesBy="inline" />
            </EventRow>
          </VStack>
        </Card>
      </LocaleProvider>
    </TestWrapper>
  )
}

function ActorEventHarness({
  actorAttributionEnabled,
  maxWidth = 420,
}: {
  actorAttributionEnabled: boolean
  maxWidth?: number
}) {
  return (
    <TestWrapper schemaTypes={[]} betaFeatures={actorAttributionEnabled ? ACTOR_ATTRIBUTION : {}}>
      <LocaleProvider>
        <Card padding={4} style={{maxWidth}}>
          <VStack gap={5}>
            <EventRow label="edit via Content Agent" testId="event-app">
              <Event event={APP_EDIT_EVENT} showChangesBy="tooltip" />
            </EventRow>
            <EventRow label="edit via an unknown app" testId="event-unknown-app">
              <Event event={UNKNOWN_APP_EDIT_EVENT} showChangesBy="tooltip" />
            </EventRow>
            <EventRow label="grouped edit, one person via an app" testId="event-grouped">
              <Event event={GROUPED_EDIT_EVENT} showChangesBy="tooltip" />
            </EventRow>
            <EventRow label="publish via Content Agent" testId="event-app-publish">
              <Event event={APP_PUBLISH_EVENT} showChangesBy="tooltip" />
            </EventRow>
            <EventRow label="direct edit" testId="event-direct">
              <Event event={EDIT_EVENT} showChangesBy="tooltip" />
            </EventRow>
            <EventRow label="edit via Content Agent, inline" testId="event-app-inline">
              <Event event={APP_EDIT_EVENT} showChangesBy="inline" />
            </EventRow>
            <EventRow label="edit via Content Agent, field tooltip" testId="event-app-field">
              <Event event={APP_EDIT_EVENT} showChangesBy="inline" showActors={false} />
            </EventRow>
          </VStack>
        </Card>
      </LocaleProvider>
    </TestWrapper>
  )
}

const badgesIn = (testId: string) =>
  page.getByTestId(testId).element().querySelectorAll('[data-testid="actor-badge"]')

describe('Event actor attribution', () => {
  let lookups: string[] = []

  beforeEach(() => {
    lookups = stubLookups()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('badges the people who made changes through an app and names the app', async () => {
    await render(<ActorEventHarness actorAttributionEnabled />)

    const app = page.getByTestId('event-app')
    await expect.element(app.getByText('Jun 15, 2020 · via Content Agent')).toBeVisible()
    const badgeCorner = badgesIn('event-app')[0].lastElementChild
    expect(badgeCorner?.getAttribute('aria-hidden')).toBe('true')
    expect(badgeCorner?.querySelector('[title]')).toBeNull()

    await expect
      .element(page.getByTestId('event-unknown-app').getByText('Jun 15, 2020 · via an app'))
      .toBeVisible()

    const grouped = page.getByTestId('event-grouped')
    await expect.element(grouped.getByText('Includes changes via Content Agent')).toBeVisible()
    expect(badgesIn('event-grouped')).toHaveLength(1)

    await expect
      .element(page.getByTestId('event-app-publish').getByText('Jun 16, 2020 · via Content Agent'))
      .toBeVisible()

    expect(badgesIn('event-direct')).toHaveLength(0)
    await expect
      .element(page.getByTestId('event-direct').getByText('Jun 15, 2020', {exact: true}))
      .toBeVisible()

    await expect
      .element(page.getByTestId('event-app-inline').getByText('Doug via Content Agent'))
      .toBeVisible()

    const field = page.getByTestId('event-app-field')
    await expect.element(field.getByText('Jun 15, 2020', {exact: true})).toBeVisible()
    await expect.element(field.getByText('Doug', {exact: true})).toBeVisible()
    expect(badgesIn('event-app-field')).toHaveLength(0)
    expect(lookups).toHaveLength(1)
  })

  it('keeps the badged avatar inside a narrow row', async () => {
    await render(<ActorEventHarness actorAttributionEnabled maxWidth={260} />)

    const row = page.getByTestId('event-app')
    await expect.element(row.getByText('Jun 15, 2020 · via Content Agent')).toBeVisible()
    const [badge] = badgesIn('event-app')
    const badgeDisc = badge.lastElementChild?.firstElementChild
    const rowRight = row.element().getBoundingClientRect().right

    expect(badgeDisc?.getBoundingClientRect().right).toBeLessThanOrEqual(rowRight)
    expect(badge.getBoundingClientRect().right).toBeLessThanOrEqual(rowRight)
  })

  it('shows nothing extra while the beta flag is off', async () => {
    await render(<ActorEventHarness actorAttributionEnabled={false} />)

    await expect
      .element(page.getByTestId('event-app').getByText('Jun 15, 2020', {exact: true}))
      .toBeVisible()
    // Longer than the SDK's 50 ms lookup batching window
    await new Promise((resolve) => setTimeout(resolve, 200))
    expect(document.querySelectorAll('[data-testid="actor-badge"]')).toHaveLength(0)
    expect(page.getByText(/· via|Includes changes via/).elements()).toHaveLength(0)
    expect(lookups).toHaveLength(0)
  })

  it('keeps the avatar stack sizes while the beta flag is off', async () => {
    await render(<ActorEventHarness actorAttributionEnabled={false} />)

    const row = page.getByTestId('event-app')
    await expect.element(row.getByText('Jun 15, 2020', {exact: true})).toBeVisible()
    const [leadingWidth, changesByWidth] = Array.from(
      row.element().querySelectorAll('[data-ui="Avatar"]'),
      (avatar) => avatar.getBoundingClientRect().width,
    )
    expect(leadingWidth).toBeGreaterThan(changesByWidth)
  })

  it('keeps the date on one line beside the contributors in a narrow row while the beta flag is off', async () => {
    await render(<ActorEventHarness actorAttributionEnabled={false} maxWidth={260} />)

    const row = page.getByTestId('event-app')
    await expect.element(row.getByText('Jun 15, 2020', {exact: true})).toBeVisible()
    const time = row.element().querySelector('time')
    const contributors = row.element().querySelectorAll('[data-ui="AvatarStack"]')[1]

    expect(time?.getClientRects()).toHaveLength(1)
    expect(time?.getBoundingClientRect().right).toBeLessThanOrEqual(
      contributors.getBoundingClientRect().left,
    )
  })
})

describe('Event', () => {
  it('renders each event kind and lists the contributors of an edit on hover', async () => {
    await render(<EventHarness />)

    const edit = page.getByTestId('event-edit')
    await expect.element(edit.getByText('Edited', {exact: true})).toBeVisible()
    await expect.element(edit.getByText('Jun 15, 2020', {exact: true})).toBeVisible()
    await expect.element(page.getByTestId('event-create').getByText('Draft created')).toBeVisible()
    await expect.element(page.getByTestId('event-publish').getByText('Published')).toBeVisible()
    await expect
      .element(page.getByTestId('event-publish').getByText('Draft', {exact: true}))
      .toBeVisible()
    await expect
      .element(page.getByTestId('event-discard').getByText('Discarded draft'))
      .toBeVisible()

    // The inline variant lists the contributors below the event.
    const inline = page.getByTestId('event-edit-inline')
    await expect.element(inline.getByText('Changes by', {exact: true})).toBeVisible()
    await expect.element(inline.getByText('Doug', {exact: true})).toBeVisible()

    // The tooltip variant lists them on hover of the trailing avatar stack
    // (the leading stack is the event author).
    expect(edit.getByText('Changes by', {exact: true}).elements()).toHaveLength(0)
    const stacks = edit.element().querySelectorAll('[data-ui="AvatarStack"]')
    expect(stacks).toHaveLength(2)
    await userEvent.hover(stacks[1])
    // Heading, avatar initial, display name.
    await expect.poll(openTooltipText).toEqual(['Changes byDDoug'])

    await settleOpenTooltip()
  })
})
