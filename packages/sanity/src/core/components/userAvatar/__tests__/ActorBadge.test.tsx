import {render, screen} from '@testing-library/react'
import {type ComponentType, type ReactNode} from 'react'
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {type OAuthActorLookup, useOAuthActors} from '../../../store/oauthActor/useOAuthActors'
import {ActorBadge, ActorVia} from '../ActorBadge'

vi.mock('../../../store/oauthActor/useOAuthActors', () => ({useOAuthActors: vi.fn()}))

const CONTENT_AGENT = 'urn:io.sanity:oauth-client:oc-content-agent'
const OTHER_STUDIO = 'urn:io.sanity:oauth-client:oc-other-studio'
const DELETED_APP = 'urn:io.sanity:oauth-client:oc-deleted'

function lookupsBy(lookupByActorId: Record<string, OAuthActorLookup['status']>) {
  vi.mocked(useOAuthActors).mockImplementation((actorIds) =>
    actorIds.map((actorId): OAuthActorLookup => {
      const status = lookupByActorId[actorId]
      return status === 'resolved'
        ? {actorId, status, displayName: 'Content Agent'}
        : {actorId, status}
    }),
  )
}

function Attribution({actorIds}: {actorIds: string[]}) {
  return (
    <div data-testid="attribution">
      <ActorBadge actorIds={actorIds}>
        <span data-testid="avatar" />
      </ActorBadge>
      <ActorVia actorIds={actorIds} prefix=" · " />
    </div>
  )
}

describe('ActorBadge and ActorVia', () => {
  let Provider: ComponentType<{children?: ReactNode}>

  beforeEach(async () => {
    Provider = await createTestProvider()
  })

  afterEach(() => {
    vi.mocked(useOAuthActors).mockReset()
  })

  test('make no app claim once every actor settles as a Studio', () => {
    lookupsBy({[OTHER_STUDIO]: 'studio'})
    render(<Attribution actorIds={[OTHER_STUDIO]} />, {wrapper: Provider})

    expect(screen.getByTestId('avatar')).toBeTruthy()
    expect(screen.queryAllByTestId('actor-badge')).toHaveLength(0)
    expect(screen.getByTestId('attribution').textContent).toBe('')
  })

  test('keep the same avatar element when a pending lookup settles as a Studio', () => {
    lookupsBy({[OTHER_STUDIO]: 'pending'})
    const {rerender} = render(<Attribution actorIds={[OTHER_STUDIO]} />, {wrapper: Provider})
    const pendingAvatar = screen.getByTestId('avatar')

    lookupsBy({[OTHER_STUDIO]: 'studio'})
    rerender(<Attribution actorIds={[OTHER_STUDIO]} />)

    expect(screen.queryAllByTestId('actor-badge')).toHaveLength(0)
    expect(screen.getByTestId('avatar')).toBe(pendingAvatar)
  })

  test('name only the app when a person also edited through a Studio', () => {
    lookupsBy({[OTHER_STUDIO]: 'studio', [CONTENT_AGENT]: 'resolved'})
    render(<Attribution actorIds={[OTHER_STUDIO, CONTENT_AGENT]} />, {wrapper: Provider})

    expect(screen.getAllByTestId('actor-badge')).toHaveLength(1)
    expect(screen.getByTestId('attribution').textContent).toBe(' · via Content Agent')
  })

  test('keep the disc without text while a lookup is pending', () => {
    lookupsBy({[OTHER_STUDIO]: 'pending'})
    render(<Attribution actorIds={[OTHER_STUDIO]} />, {wrapper: Provider})

    expect(screen.getAllByTestId('actor-badge')).toHaveLength(1)
    expect(screen.getByTestId('attribution').textContent).toBe('')
  })

  test('keep the disc while a Studio sits beside a pending lookup', () => {
    lookupsBy({[OTHER_STUDIO]: 'studio', [CONTENT_AGENT]: 'pending'})
    render(<Attribution actorIds={[OTHER_STUDIO, CONTENT_AGENT]} />, {wrapper: Provider})

    expect(screen.getAllByTestId('actor-badge')).toHaveLength(1)
    expect(screen.getByTestId('attribution').textContent).toBe('')
  })

  test('still read "via an app" for a client the API cannot name', () => {
    lookupsBy({[DELETED_APP]: 'unknown'})
    render(<Attribution actorIds={[DELETED_APP]} />, {wrapper: Provider})

    expect(screen.getAllByTestId('actor-badge')).toHaveLength(1)
    expect(screen.getByTestId('attribution').textContent).toBe(' · via an app')
  })
})
