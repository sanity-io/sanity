import {studioTheme, ThemeProvider} from '@sanity/ui'
import {render, screen, waitFor} from '@testing-library/react'
import {type ReactNode} from 'react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {type StudioReadyMeasured as StudioReadyMeasuredType} from '../__telemetry__/bootstrap.telemetry'
import {type StudioLayoutComponent as StudioLayoutComponentType} from '../StudioLayoutComponent'

// StudioLayout renders `@sanity/ui` components that require a `ThemeProvider`
// via context. Wrap every render in a minimal studio theme.
const wrapper = ({children}: {children: ReactNode}) => (
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  <ThemeProvider theme={studioTheme}>{children}</ThemeProvider>
)

vi.mock('@sanity/telemetry/react', () => ({
  useTelemetry: vi.fn(),
}))

vi.mock('../workspace', () => ({
  useWorkspace: vi.fn(),
}))

vi.mock('../networkCheck/useNetworkProtocolCheck', () => ({
  useNetworkProtocolCheck: vi.fn(),
}))

vi.mock('../studio-components-hooks/useNavbarComponent', () => ({
  useNavbarComponent: () => () => <div data-testid="navbar" />,
}))

vi.mock('../studio-components-hooks/useActiveToolLayoutComponent', () => ({
  useActiveToolLayoutComponent:
    () =>
    ({activeTool}: {activeTool: {name: string}}) => (
      <div data-testid={`active-tool-${activeTool.name}`} />
    ),
}))

vi.mock('sanity/router', () => ({
  RouteScope: ({children}: {children: React.ReactNode}) => <>{children}</>,
  useRouter: () => ({}),
  useRouterState: vi.fn(),
}))

vi.mock('sanity/_singletons', async () => ({
  // The kit's `Card` reads its theme from this context
  KitThemeContext: (await vi.importActual<{KitThemeContext: unknown}>('sanity/_singletons'))
    .KitThemeContext,
  MountedToolsContext: {
    Provider: ({children}: {children: React.ReactNode}) => <>{children}</>,
  },
  NavbarContext: {
    Provider: ({children}: {children: React.ReactNode}) => <>{children}</>,
  },
  RouterContext: {
    Provider: ({children}: {children: React.ReactNode}) => <>{children}</>,
  },
}))

vi.mock('../StudioErrorBoundary', () => ({
  StudioErrorBoundary: ({children}: {children: React.ReactNode}) => <>{children}</>,
}))

vi.mock('../unclaimedProject/UnclaimedProjectNudge', () => ({
  UnclaimedProjectNudge: () => null,
}))

vi.mock('../screens/NoToolsScreen', () => ({
  NoToolsScreen: () => <div data-testid="no-tools" />,
}))

vi.mock('../screens/ToolNotFoundScreen', () => ({
  ToolNotFoundScreen: () => <div data-testid="tool-not-found" />,
}))

vi.mock('../../components/loadingBlock/LoadingBlock', () => ({
  LoadingBlock: () => <div data-testid="loading-block" />,
}))

vi.mock('../../limits/context/documents/DocumentLimitsUpsellPanel', () => ({
  DocumentLimitsUpsellPanel: () => null,
}))

vi.mock('../../limits/context/documents/isDocumentLimitError', () => ({
  isDocumentLimitError: () => false,
}))

vi.mock('../../config/isDefaultRouteTool', () => ({
  isDefaultRouteTool: () => true,
}))

type Tool = {
  name: string
  title: string
  component: React.ComponentType
}

const makeTool = (name: string): Tool => ({
  name,
  title: name,
  component: () => <div data-testid={`tool-${name}`} />,
})

describe('StudioLayoutComponent telemetry', () => {
  let telemetryLog: ReturnType<typeof vi.fn>
  let StudioLayoutComponent: typeof StudioLayoutComponentType
  let StudioReadyMeasured: typeof StudioReadyMeasuredType

  beforeEach(async () => {
    // Reset module graph so the module-level `studioReadyFired` guard
    // starts fresh each test.
    vi.resetModules()

    telemetryLog = vi.fn()

    const {useTelemetry} = await import('@sanity/telemetry/react')
    ;(useTelemetry as ReturnType<typeof vi.fn>).mockReturnValue({log: telemetryLog})
    ;({StudioLayoutComponent} = await import('../StudioLayoutComponent'))
    ;({StudioReadyMeasured} = await import('../__telemetry__/bootstrap.telemetry'))
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  const setupWorkspace = async (tools: Tool[], activeToolName: string | undefined) => {
    const {useWorkspace} = await import('../workspace')
    ;(useWorkspace as ReturnType<typeof vi.fn>).mockReturnValue({
      name: 'test-workspace',
      title: 'Test Workspace',
      tools,
      // These tests cover the Studio Ready event. Stay on the unmount path so hidden tools are
      // not part of the render.
      reactActivityMode: {enabled: false},
    })
    const {useRouterState} = await import('sanity/router')
    ;(useRouterState as ReturnType<typeof vi.fn>).mockImplementation(
      (selector: (state: {tool?: string}) => unknown) => selector({tool: activeToolName}),
    )
  }

  // `ToolMountTimer` logs its own event for the mounted tool; these tests only care about the
  // Studio Ready event.
  const studioReadyCalls = () =>
    telemetryLog.mock.calls.filter(([event]) => event === StudioReadyMeasured)

  it('fires Studio Ready Measured once when active tool resolves', async () => {
    await setupWorkspace([makeTool('structure'), makeTool('vision')], 'structure')

    render(<StudioLayoutComponent />, {wrapper})

    await waitFor(() => {
      expect(studioReadyCalls()).toHaveLength(1)
    })

    expect(telemetryLog).toHaveBeenCalledWith(
      StudioReadyMeasured,
      expect.objectContaining({
        activeToolName: 'structure',
        toolsCount: 2,
        durationMs: expect.any(Number),
        // jsdom reports a visible document, so the snapshot is a clean foreground load.
        wasHidden: false,
        visibilityState: 'visible',
        firstHiddenTime: null,
      }),
    )
    expect(studioReadyCalls()[0][1].durationMs).toBeGreaterThanOrEqual(0)
  })

  it('does not fire Studio Ready Measured when no active tool is resolved', async () => {
    await setupWorkspace([makeTool('structure')], undefined)

    render(<StudioLayoutComponent />, {wrapper})

    // Give effects a chance to run.
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(studioReadyCalls()).toHaveLength(0)
  })

  it('fires Studio Ready Measured only once across re-renders', async () => {
    await setupWorkspace([makeTool('structure'), makeTool('vision')], 'structure')

    const {rerender} = render(<StudioLayoutComponent />, {wrapper})

    await waitFor(() => {
      expect(studioReadyCalls()).toHaveLength(1)
    })

    rerender(<StudioLayoutComponent />)
    rerender(<StudioLayoutComponent />)

    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(studioReadyCalls()).toHaveLength(1)
  })

  it('treats the legacy desk tool name as an unknown tool', async () => {
    await setupWorkspace([makeTool('structure')], 'desk')

    render(<StudioLayoutComponent />, {wrapper})

    expect(screen.getByTestId('tool-not-found')).toBeInTheDocument()
    expect(screen.queryByTestId('active-tool-structure')).not.toBeInTheDocument()
  })
})
