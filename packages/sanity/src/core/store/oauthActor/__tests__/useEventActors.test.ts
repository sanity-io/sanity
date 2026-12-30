import {renderHook} from '@testing-library/react'
import {beforeEach, describe, expect, test, vi} from 'vitest'

import {type EditDocumentVersionEvent} from '../../events/types'
import {getOwnOAuthActor, useContributorActors, useHeadActorIds} from '../useEventActors'

const CONTENT_AGENT = 'urn:io.sanity:oauth-client:oc-content-agent'
const TIMESTAMP = '2020-06-15T12:00:00.000Z'

const workspace = vi.hoisted(() => ({
  beta: {} as {actorAttribution?: {enabled: boolean}},
  __internal: {options: {auth: undefined}},
}))

vi.mock('../../../studio/workspace', () => ({useWorkspace: () => workspace}))

const APP_EDIT_EVENT: EditDocumentVersionEvent = {
  type: 'editDocumentVersion',
  id: 'edit-1',
  timestamp: TIMESTAMP,
  author: 'doug',
  actor: CONTENT_AGENT,
  documentVariantType: 'draft',
  documentId: 'drafts.article-1',
  contributors: ['doug'],
  revisionId: 'rev-1',
  transactions: [
    {
      type: 'editTransaction',
      author: 'doug',
      actor: CONTENT_AGENT,
      timestamp: TIMESTAMP,
      revisionId: 'rev-1',
    },
  ],
}

describe('getOwnOAuthActor', () => {
  test("names the workspace's own OAuth client, which edits never count as made through an app", () => {
    expect(getOwnOAuthActor({experimental_oauth: {clientId: 'oc-studio'}})).toBe(
      'urn:io.sanity:oauth-client:oc-studio',
    )
    expect(getOwnOAuthActor({loginMethod: 'cookie'})).toBeUndefined()
    expect(getOwnOAuthActor(undefined)).toBeUndefined()
  })
})

describe('event actor hooks', () => {
  beforeEach(() => {
    workspace.beta = {actorAttribution: {enabled: true}}
  })

  test('report the apps behind an event while the beta flag is on', () => {
    const contributors = renderHook(() => useContributorActors(APP_EDIT_EVENT)).result.current
    const head = renderHook(() => useHeadActorIds(APP_EDIT_EVENT)).result.current

    expect(contributors).toEqual(new Map([['doug', [CONTENT_AGENT]]]))
    expect(head).toEqual([CONTENT_AGENT])
  })

  test('report no apps while the beta flag is off', () => {
    workspace.beta = {}
    const contributors = renderHook(() => useContributorActors(APP_EDIT_EVENT)).result.current
    const head = renderHook(() => useHeadActorIds(APP_EDIT_EVENT)).result.current

    expect(contributors.size).toBe(0)
    expect(head).toHaveLength(0)
  })

  test('report no contributor apps when the caller does not show them', () => {
    const {result} = renderHook(() => useContributorActors(APP_EDIT_EVENT, false))

    expect(result.current.size).toBe(0)
  })
})
