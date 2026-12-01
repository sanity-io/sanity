import {createClient} from '@sanity/client'
import {ResourceProvider} from '@sanity/sdk-react'
import {act, renderHook, waitFor} from '@testing-library/react'
import {type ReactNode} from 'react'
import {NEVER} from 'rxjs'
import {type Workspace} from 'sanity'
import {
  createWorkspaceFromConfig,
  SourceProvider,
  WorkspaceProvider,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
import {beforeAll, describe, expect, it, vi} from 'vitest'

import {useSavedQueries} from './useSavedQueries'

const sharedDoc = {_id: 'shared-1', authorId: 'user-1', savedAt: '2026-01-01', url: '/shared'}

// The slice of the workspace client the shared queries read
const client = {
  fetch: () => Promise.resolve([sharedDoc]),
  observable: {listen: () => NEVER},
}

vi.mock('sanity', async (importOriginal) => ({
  ...(await importOriginal()),
  useClient: () => client,
  useCurrentUser: () => ({id: 'user-1'}),
}))

let workspace: Workspace

beforeAll(async () => {
  workspace = await createWorkspaceFromConfig({
    projectId: 'test',
    dataset: 'test',
    name: 'default',
    currentUser: {
      id: 'user-1',
      name: 'Test',
      email: 'test@example.com',
      // oxlint-disable-next-line no-deprecated -- `CurrentUser` still requires it
      role: '',
      roles: [],
    },
    getClient: ({apiVersion}) =>
      createClient({projectId: 'test', dataset: 'test', apiVersion, useCdn: false}),
  })
})

// Like the Media Library's form, which is scoped to an organization and has no project, so the
// personal saved queries, stored per project, have nowhere to be stored
function WithoutProject({children}: {children: ReactNode}) {
  return (
    <ResourceProvider resource={{mediaLibraryId: 'test'}} fallback={null}>
      <WorkspaceProvider workspace={workspace}>
        <SourceProvider source={workspace.unstable_sources[0]}>{children}</SourceProvider>
      </WorkspaceProvider>
    </ResourceProvider>
  )
}

describe('useSavedQueries under an App SDK instance without a project', () => {
  it('lists the shared queries only, and personal saves and deletes do nothing', async () => {
    const consoleError = vi.spyOn(console, 'error')
    const {result} = renderHook(() => useSavedQueries(), {wrapper: WithoutProject})

    await waitFor(() =>
      expect(result.current.queries.map((query) => query._key)).toEqual(['shared-1']),
    )

    await act(async () => {
      await result.current.saveQuery({url: '/personal', savedAt: '2026-01-02'})
    })
    await act(() => result.current.deleteQuery('missing'))
    await act(() => result.current.clearQueries())

    expect(result.current.queries.map((query) => query._key)).toEqual(['shared-1'])
    expect(result.current.error).toBeUndefined()
    expect(result.current.saveQueryError).toBeUndefined()
    expect(result.current.deleteQueryError).toBeUndefined()
    expect(consoleError).not.toHaveBeenCalled()
  })
})
