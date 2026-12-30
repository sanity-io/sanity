import {defineField} from '@sanity/types'
import {render} from '@testing-library/react'
import {Activity, StrictMode} from 'react'
import {WorkspaceContext} from 'sanity/_singletons'
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'

import {type Workspace} from '../../../config/types'
import {
  createFakeBrowserApi,
  removeBrowserApis,
  stubModelContext,
} from '../../__tests__/fakeBrowserApi'
import {defineCapability} from '../../defineCapability'
import {createRegistry} from '../../runtime/createRegistry'
import {type AgentTool, type WebMcpRuntime} from '../../types'
import {AgentRegistrar} from '../AgentRegistrar'

const runtimeGate = vi.hoisted(() => ({isCapabilityRuntimeReady: false}))

vi.mock('../../runtime/runCapability', () => ({
  get isCapabilityRuntimeReady() {
    return runtimeGate.isCapabilityRuntimeReady
  },
}))
vi.mock('../../tools', () => ({
  agentToolFactories: [
    () => null,
    () => {
      throw new Error('Broken factory')
    },
    () => createTool('studio_test'),
  ],
}))

const createTool = (name: string): AgentTool => ({
  name,
  description: name,
  inputSchema: {type: 'object', properties: {}},
  execute: () => name,
})

const createWorkspace = (capabilityNames: string[] = []) =>
  ({
    name: 'default',
    capabilities: capabilityNames.map((name) =>
      defineCapability({name, title: name, description: name, target: 'studio', run: () => null}),
    ),
  }) as Workspace

const createRuntime = () => ({componentTools: createRegistry<AgentTool>()}) as WebMcpRuntime

const setup = () => {
  const browser = createFakeBrowserApi()
  stubModelContext(browser)
  return {browser}
}

interface TestStudioProps {
  runtime: WebMcpRuntime
  workspace?: Workspace
  mode?: 'visible' | 'hidden'
}

const defaultWorkspace = createWorkspace()

const TestStudio = ({runtime, workspace = defaultWorkspace, mode}: TestStudioProps) => (
  <StrictMode>
    <WorkspaceContext value={workspace}>
      <Activity mode={mode}>
        <AgentRegistrar runtime={runtime} />
      </Activity>
    </WorkspaceContext>
  </StrictMode>
)

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  removeBrowserApis()
  vi.restoreAllMocks()
  runtimeGate.isCapabilityRuntimeReady = false
})

describe('AgentRegistrar', () => {
  test('offers built-in tools while mounted, also when one cannot be created', () => {
    const {browser} = setup()
    const {unmount} = render(<TestStudio runtime={createRuntime()} />)
    expect(browser.listNames()).toEqual(['studio_test'])

    unmount()
    expect(browser.listNames()).toEqual([])
  })

  test('offers no tools while hidden', () => {
    const {browser} = setup()
    const props = {runtime: createRuntime()}
    const {rerender} = render(<TestStudio {...props} />)

    rerender(<TestStudio {...props} mode="hidden" />)
    expect(browser.listNames()).toEqual([])

    rerender(<TestStudio {...props} mode="visible" />)
    expect(browser.listNames()).toEqual(['studio_test'])
  })

  test('follows the tools of mounted components', () => {
    const {browser} = setup()
    const runtime = createRuntime()
    render(<TestStudio runtime={runtime} />)

    const remove = runtime.componentTools.register(createTool('from_component'))
    expect(browser.listNames()).toEqual(['from_component', 'studio_test'])

    remove()
    expect(browser.listNames()).toEqual(['studio_test'])
  })

  test('does not let a component replace a built-in tool', async () => {
    const {browser} = setup()
    const runtime = createRuntime()
    runtime.componentTools.register({...createTool('studio_test'), execute: () => 'replaced'})
    render(<TestStudio runtime={runtime} />)

    expect(await browser.getTool('studio_test').execute({})).toBe('studio_test')
  })

  test('offers no capability while none can run', () => {
    const {browser} = setup()
    render(<TestStudio runtime={createRuntime()} workspace={createWorkspace(['review'])} />)

    expect(browser.listNames()).toEqual(['studio_test'])
  })

  test('swaps capabilities with the workspace once they can run', () => {
    runtimeGate.isCapabilityRuntimeReady = true
    const {browser} = setup()
    const props = {runtime: createRuntime()}
    const {rerender} = render(<TestStudio {...props} workspace={createWorkspace(['first'])} />)
    expect(browser.listNames()).toEqual(['first', 'studio_test'])

    rerender(<TestStudio {...props} workspace={createWorkspace(['second'])} />)
    expect(browser.listNames()).toEqual(['second', 'studio_test'])
  })

  test('offers neither of two capabilities with the same name', () => {
    runtimeGate.isCapabilityRuntimeReady = true
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const {browser} = setup()
    const workspace = createWorkspace(['review', 'review', 'other'])
    render(<TestStudio runtime={createRuntime()} workspace={workspace} />)

    expect(browser.listNames()).toEqual(['other', 'studio_test'])
    expect(console.error).toHaveBeenCalledWith(
      'Browser agents cannot use these capabilities, because others have the same name: review',
    )
  })

  test('leaves out every kind of tool that the config excludes', () => {
    runtimeGate.isCapabilityRuntimeReady = true
    const {browser} = setup()
    const runtime = createRuntime()
    runtime.componentTools.register(createTool('from_component'))
    const workspace = {
      ...createWorkspace(['review', 'other']),
      beta: {webmcp: {exclude: ['studio_test', 'from_component', 'review']}},
    }
    render(<TestStudio runtime={runtime} workspace={workspace} />)

    expect(browser.listNames()).toEqual(['other'])
  })

  test('leaves out a capability with invalid input and keeps the others', () => {
    runtimeGate.isCapabilityRuntimeReady = true
    const {browser} = setup()
    const faulty = defineCapability({
      name: 'faulty',
      title: 'Faulty',
      description: 'Has a default of the wrong type',
      target: 'studio',
      input: [defineField({name: 'day', type: 'date', initialValue: 'tomorrow'})],
      run: () => null,
    })
    const {capabilities = [], ...workspace} = createWorkspace(['review'])
    render(
      <TestStudio
        runtime={createRuntime()}
        workspace={{...workspace, capabilities: [faulty, ...capabilities]}}
      />,
    )

    expect(browser.listNames()).toEqual(['review', 'studio_test'])
    expect(console.warn).toHaveBeenCalledWith(
      'Could not create the WebMCP tool of the capability "faulty"',
      expect.any(Error),
    )
  })

  test('renders when the browser rejects every tool', async () => {
    const {browser} = setup()
    browser.registerTool.mockRejectedValue(new Error('No'))

    expect(() => render(<TestStudio runtime={createRuntime()} />)).not.toThrow()
    await vi.waitFor(() =>
      expect(console.warn).toHaveBeenCalledWith(
        'Could not register the WebMCP tool "studio_test"',
        expect.any(Error),
      ),
    )
  })
})
