import {act, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {type ReactNode, Suspense, use} from 'react'
import {type ObservablePromise} from 'react-rx'
import {defer, NEVER, type Observable, ReplaySubject} from 'rxjs'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {LayerProvider} from '../../../../../../ui-components/layer/LayerProvider'
import {type WorkspaceSummary} from '../../../../../config/types'
import {V4ThemeBridge} from '../../../../transitional/V4ThemeBridge'
import {WorkspaceMenuButton} from '../WorkspaceMenuButton'

const {probeSubscriptions, projectName$, projectNameSubscriptions, setActiveWorkspace} = vi.hoisted(
  () => ({
    probeSubscriptions: {count: 0},
    projectName$: {current: null as null | Observable<string | null>},
    projectNameSubscriptions: {count: 0},
    setActiveWorkspace: vi.fn(),
  }),
)

vi.mock('../../../../../store/datastores', () => {
  const projectStore = {
    getProjectName: () =>
      defer(() => {
        projectNameSubscriptions.count += 1
        return projectName$.current ?? NEVER
      }),
  }
  return {useProjectStore: () => projectStore}
})
vi.mock('../../../../../i18n/hooks/useTranslation', () => ({
  useTranslation: () => ({t: (key: string) => key}),
}))
vi.mock('../ManageMenu', () => ({
  ManageMenu: ({projectNamePromise}: {projectNamePromise: ObservablePromise<string | null>}) => (
    <div data-testid="manage-menu">
      <Suspense fallback={<span data-testid="project-name-pending" />}>
        <ProjectNameProbe promise={projectNamePromise} />
      </Suspense>
    </div>
  ),
}))

function ProjectNameProbe({promise}: {promise: ObservablePromise<string | null>}) {
  return <span data-testid="project-name">{use(promise)}</span>
}

async function renderButton() {
  // oxlint-disable-next-line testing-library/no-unnecessary-act -- the probe reads the promise with use() during the hidden menu's yielding pre-render, which React's sync act reports as an unflushed suspension
  await act(async () => {
    render(<WorkspaceMenuButton />, {wrapper})
  })
}

async function openMenuItem(title: string) {
  // oxlint-disable-next-line testing-library/no-unnecessary-act -- opening the menu reveals the probe that reads the project name with use()
  await act(async () => {
    await userEvent.click(screen.getByRole('button', {name: /Workspace A/}))
  })

  return (await screen.findByText(title)).closest('a')!
}

// One subscription = one would-be `/auth/id` request. Creating the observable is free; only
// subscribing fires the request. So: count subscriptions.
// Each workspace has its own auth store.
function createAuth() {
  return {
    state: NEVER,
    currentUserId: defer(() => {
      probeSubscriptions.count += 1
      return NEVER
    }),
  }
}
const workspaceA = {
  name: 'workspace-a',
  basePath: '/workspace-a',
  auth: createAuth(),
  title: 'Workspace A',
  projectId: 'project-a',
  dataset: 'production',
} as unknown as WorkspaceSummary
const workspaceB = {
  name: 'workspace-b',
  basePath: '/workspace-b',
  auth: createAuth(),
  title: 'Workspace B',
  projectId: 'project-b',
  dataset: 'production',
} as unknown as WorkspaceSummary

vi.mock('../../../../workspaces/useVisibleWorkspaces', () => ({
  useVisibleWorkspaces: () => ({visibleWorkspaces: [workspaceA, workspaceB]}),
}))
vi.mock('../../../../activeWorkspaceMatcher/useActiveWorkspace', () => ({
  useActiveWorkspace: () => ({activeWorkspace: workspaceA, setActiveWorkspace}),
}))

const wrapper = ({children}: {children: ReactNode}) => (
  <V4ThemeBridge scheme="light">
    <LayerProvider>{children}</LayerProvider>
  </V4ThemeBridge>
)

describe('WorkspaceMenuButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    probeSubscriptions.count = 0
    projectNameSubscriptions.count = 0
    const held$ = new ReplaySubject<string | null>(1)
    held$.next('Sanity Studio Test Data')
    projectName$.current = held$
  })

  it('does not render the closed menu content or subscribe any auth probe at boot', async () => {
    await renderButton()

    // Closed popovers render nothing until the menu opens or its button shows
    // intent to open it (@sanity/ui v4.4). So: zero requests at boot.
    expect(screen.queryByTestId('manage-menu')).not.toBeInTheDocument()
    expect(probeSubscriptions.count).toBe(0)
  })

  it('pre-renders the closed menu content on hover without subscribing its auth probes', async () => {
    await renderButton()

    await userEvent.hover(screen.getByRole('button', {name: /Workspace A/}))

    // Hover is intent to open: the menu content pre-renders hidden
    // (`<Activity>`), so the item probe observables get created…
    expect(await screen.findByTestId('manage-menu')).toBeInTheDocument()
    expect(screen.getByText('Workspace B')).toBeInTheDocument()

    // …but the only subscriptions are the hover preload's, one per workspace.
    // Why: with an initialValue, react-rx skips its render-phase warm-up
    // (react-rx#506). The subscription waits for commit, and hidden
    // Activity defers commit until the menu opens.
    // Without the warm-up skip each hidden item would subscribe too.
    expect(probeSubscriptions.count).toBe(2)
  })

  it('subscribes the auth probes when the menu opens without a preceding hover or focus', async () => {
    await renderButton()

    // oxlint-disable-next-line testing-library/prefer-user-event -- userEvent.click emits hover and focus first, which would trigger the preload; this test needs a bare click so the only probe trigger is the reveal itself
    fireEvent.click(screen.getByRole('button', {name: /Workspace A/}))

    // Open → Activity flips visible → effects mount → each item subscribes.
    await waitFor(() => expect(probeSubscriptions.count).toBe(2))
  })

  it('settles the project name from the visible button while the menu is still closed', async () => {
    await renderButton()

    // Hover is intent to open, so the closed menu content pre-renders hidden.
    await userEvent.hover(screen.getByRole('button', {name: /Workspace A/}))

    expect(await screen.findByTestId('project-name')).toHaveTextContent('Sanity Studio Test Data')
    expect(screen.queryByTestId('project-name-pending')).not.toBeInTheDocument()
    expect(projectNameSubscriptions.count).toBe(1)
  })

  it('subscribes the auth probes on hover while the menu stays closed', async () => {
    await renderButton()

    await userEvent.hover(screen.getByRole('button', {name: /Workspace A/}))

    // Hover preload: one probe per workspace, buffered before the click.
    // The hidden menu items themselves still subscribe nothing.
    expect(probeSubscriptions.count).toBe(2)
  })

  it('switches workspace in place instead of loading the page', async () => {
    await renderButton()
    const item = await openMenuItem('Workspace B')

    // oxlint-disable-next-line testing-library/prefer-user-event -- the return value tells whether the browser would have followed the link
    const followedLink = fireEvent.click(item)

    expect(followedLink).toBe(false)
    expect(setActiveWorkspace).toHaveBeenCalledExactlyOnceWith('workspace-b')
  })

  it('leaves a click the host already handled to the host', async () => {
    await renderButton()
    const item = await openMenuItem('Workspace B')
    // Stands in for the Dashboard bridge, which claims links to other workspaces in the capture phase
    const claimClick = vi.fn((event: Event) => event.preventDefault())
    window.addEventListener('click', claimClick, true)

    try {
      // oxlint-disable-next-line testing-library/prefer-user-event -- a single click event, so the host listener sees exactly the click React handles
      fireEvent.click(item)
    } finally {
      window.removeEventListener('click', claimClick, true)
    }

    expect(claimClick).toHaveBeenCalledOnce()
    expect(setActiveWorkspace).not.toHaveBeenCalled()
  })

  it.each([
    ['cmd-click', {metaKey: true}],
    ['ctrl-click', {ctrlKey: true}],
    ['middle click', {button: 1}],
  ])('leaves a %s to the browser', async (_, init) => {
    await renderButton()
    const item = await openMenuItem('Workspace B')

    let followedLink: boolean | undefined
    // Runs after React's handler on the render container; jsdom can't navigate, so stop the link here
    const stopNavigation = (event: Event) => {
      followedLink = !event.defaultPrevented
      event.preventDefault()
    }
    document.addEventListener('click', stopNavigation)
    // oxlint-disable-next-line testing-library/prefer-user-event -- sets the modifier and button on a single click without userEvent's pointer sequence
    fireEvent.click(item, init)
    document.removeEventListener('click', stopNavigation)

    expect(followedLink).toBe(true)
    expect(setActiveWorkspace).not.toHaveBeenCalled()
  })
})
