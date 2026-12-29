import {render, screen, waitFor} from '@testing-library/react'
import {use} from 'react'
import {WebMcpRuntimeContext} from 'sanity/_singletons'
import {afterEach, describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../test/testUtils/TestProvider'
import {type ProviderProps} from '../../config/studio/types'
import {type SingleWorkspace} from '../../config/types'
import {AgentTools} from '../components/AgentTools'
import type * as WebMcpRootModule from '../components/WebMcpRoot.lazy'
import {defineCapability} from '../defineCapability'
import {webmcp} from '../plugin'

const {registrarLoaded, rootLoaded, rootRendered} = vi.hoisted(() => ({
  registrarLoaded: vi.fn(),
  rootLoaded: vi.fn(),
  rootRendered: vi.fn(),
}))

vi.mock('../components/WebMcpRoot.lazy', async (importOriginal) => {
  rootLoaded()
  const {default: WebMcpRoot} = await importOriginal<typeof WebMcpRootModule>()
  return {
    default: (props: Parameters<typeof WebMcpRoot>[0]) => {
      rootRendered()
      return <WebMcpRoot {...props} />
    },
  }
})

vi.mock('../components/AgentRegistrar.lazy', (importOriginal) => {
  registrarLoaded()
  return importOriginal()
})

const WebMcpStudioProvider = webmcp().studio!.components!.provider!

const capability = defineCapability({
  name: 'ping',
  title: 'Ping',
  description: 'Pings.',
  target: 'studio',
  run: () => null,
})

const Runtime = () => <span>runtime: {use(WebMcpRuntimeContext) ? 'ready' : 'none'}</span>

const renderDefault = (props: ProviderProps) => <>{props.children}</>

const renderPlugin = async (config: Partial<SingleWorkspace> = {}) => {
  const TestProvider = await createTestProvider({config})
  render(
    <TestProvider>
      <WebMcpStudioProvider renderDefault={renderDefault}>
        <span>studio</span>
        <Runtime />
        <AgentTools />
      </WebMcpStudioProvider>
    </TestProvider>,
  )
  await screen.findByText('studio')
}

const stubModelContext = () => {
  const registerTool = vi.fn((_tool: {name: string}, _options: {signal: AbortSignal}) =>
    Promise.resolve(),
  )
  Object.defineProperty(document, 'modelContext', {configurable: true, value: {registerTool}})
  return registerTool
}

afterEach(() => {
  Reflect.deleteProperty(document, 'modelContext')
  rootRendered.mockReset()
})

describe('webmcp plugin', () => {
  // First: a module is only loaded once per file
  test('loads nothing in browsers without WebMCP', async () => {
    await renderPlugin()

    expect(screen.getByText('studio')).toBeInTheDocument()
    expect(rootLoaded).not.toHaveBeenCalled()
    expect(registrarLoaded).not.toHaveBeenCalled()
  })

  test('registers Studio tools without any configuration', async () => {
    const registerTool = stubModelContext()
    await renderPlugin()

    await waitFor(() =>
      expect(registerTool).toHaveBeenCalledWith(
        expect.objectContaining({name: 'studio_get_context'}),
        expect.objectContaining({signal: expect.any(AbortSignal)}),
      ),
    )
  })

  test('offers no tools while the Studio layout is not shown', async () => {
    const registerTool = stubModelContext()
    const TestProvider = await createTestProvider()
    render(
      <TestProvider>
        <WebMcpStudioProvider renderDefault={renderDefault}>
          <span>Accept the policy first</span>
          <Runtime />
        </WebMcpStudioProvider>
      </TestProvider>,
    )

    expect(await screen.findByText('runtime: ready')).toBeInTheDocument()
    expect(registerTool).not.toHaveBeenCalled()
  })

  test('serves capabilities to the UI in browsers without WebMCP', async () => {
    await renderPlugin({capabilities: [capability]})

    expect(await screen.findByText('runtime: ready')).toBeInTheDocument()
  })

  test('keeps serving capabilities to the UI when WebMCP is turned off, but not to agents', async () => {
    const registerTool = stubModelContext()
    await renderPlugin({capabilities: [capability], beta: {webmcp: {enabled: false}}})

    expect(await screen.findByText('runtime: ready')).toBeInTheDocument()
    expect(registerTool).not.toHaveBeenCalled()
  })

  test('does nothing when WebMCP is turned off and there are no capabilities', async () => {
    const registerTool = stubModelContext()
    await renderPlugin({beta: {webmcp: {enabled: false}}})

    expect(screen.getByText('runtime: none')).toBeInTheDocument()
    expect(rootRendered).not.toHaveBeenCalled()
    expect(registerTool).not.toHaveBeenCalled()
  })

  test('keeps the Studio running when it fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    stubModelContext()
    rootRendered.mockImplementation(() => {
      throw new Error('Could not start')
    })
    await renderPlugin()

    await waitFor(() => expect(rootRendered).toHaveBeenCalled())
    expect(screen.getByText('studio')).toBeInTheDocument()
    expect(screen.queryByText('Could not start')).not.toBeInTheDocument()
  })
})
