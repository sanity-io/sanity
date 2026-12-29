import {afterEach, describe, expect, test} from 'vitest'

import {
  createFakeBrowserApi,
  removeBrowserApis,
  stubModelContext,
  stubToolManager,
} from '../../__tests__/fakeBrowserApi'
import {type AgentTool} from '../../types'
import {getAgentToolHost} from '../getAgentToolHost'

const tool: AgentTool = {
  name: 'studio_test',
  title: 'Test',
  description: 'Tests',
  inputSchema: {type: 'object', properties: {}},
  effect: 'none',
  isOutputUntrusted: true,
  execute: () => ({value: 1}),
}
const options = () => ({signal: new AbortController().signal})

afterEach(removeBrowserApis)

describe('getAgentToolHost', () => {
  test('returns null without a browser API', () => {
    expect(getAgentToolHost()).toBeNull()
  })

  test.each([null, 'text', {}, {registerTool: true}])('ignores an unusable API: %j', (value) => {
    stubModelContext(value)
    stubToolManager(value)

    expect(getAgentToolHost()).toBeNull()
  })

  test('returns null when reading the API throws', () => {
    Object.defineProperty(document, 'modelContext', {
      configurable: true,
      get: () => {
        throw new Error('Not here')
      },
    })

    expect(getAgentToolHost()).toBeNull()
  })

  test('describes a tool the way `document.modelContext` expects', async () => {
    const modelContext = createFakeBrowserApi()
    stubModelContext(modelContext)

    await getAgentToolHost()?.register(tool, options())

    expect(modelContext.getTool('studio_test')).toEqual({
      name: 'studio_test',
      title: 'Test',
      description: 'Tests',
      inputSchema: {type: 'object', properties: {}},
      annotations: {readOnlyHint: true, consequentialHint: false, untrustedContentHint: true},
      execute: expect.any(Function),
    })
  })

  test('describes a tool the way `window.toolManager` expects', async () => {
    const toolManager = createFakeBrowserApi()
    stubToolManager(toolManager)

    await getAgentToolHost()?.register(tool, options())

    expect(toolManager.getTool('studio_test')).toEqual({
      name: 'studio_test',
      naturalLanguageProperties: {
        title: 'Test',
        description: 'Tests',
        inputSchema: {type: 'object', properties: {}},
        outputSchema: {},
        annotations: {effectHint: 'none', outputTrustHint: 'untrusted', audienceHint: 'user'},
      },
      execute: expect.any(Function),
    })
  })

  test('marks a tool without an effect as consequential in both APIs', async () => {
    const modelContext = createFakeBrowserApi()
    const toolManager = createFakeBrowserApi()
    const {effect: _effect, ...toolWithoutEffect} = tool

    stubModelContext(modelContext)
    await getAgentToolHost()?.register(toolWithoutEffect, options())
    stubToolManager(toolManager)
    await getAgentToolHost()?.register(toolWithoutEffect, options())

    expect(modelContext.getTool('studio_test')).toMatchObject({
      annotations: {readOnlyHint: false, consequentialHint: true},
    })
    expect(toolManager.getTool('studio_test')).toMatchObject({
      naturalLanguageProperties: {annotations: {effectHint: 'consequential'}},
    })
  })

  test('uses only `window.toolManager` when the browser has both', async () => {
    const modelContext = createFakeBrowserApi()
    const toolManager = createFakeBrowserApi()
    stubModelContext(modelContext)
    stubToolManager(toolManager)

    await getAgentToolHost()?.register(tool, options())

    expect(toolManager.listNames()).toEqual(['studio_test'])
    expect(modelContext.registerTool).not.toHaveBeenCalled()
  })

  test('returns the same result through both APIs', async () => {
    const modelContext = createFakeBrowserApi()
    const toolManager = createFakeBrowserApi()

    stubModelContext(modelContext)
    await getAgentToolHost()?.register(tool, options())
    stubToolManager(toolManager)
    await getAgentToolHost()?.register(tool, options())

    expect(await modelContext.getTool('studio_test').execute({})).toEqual({value: 1})
    expect(await toolManager.getTool('studio_test').execute({})).toEqual({value: 1})
  })

  test.each([
    ['document.modelContext', stubModelContext],
    ['window.toolManager', stubToolManager],
  ])('cancels a waiting tool through `%s`', async (_name, stub) => {
    const browser = createFakeBrowserApi()
    const caller = new AbortController()
    const waitForever: AgentTool['execute'] = (_input, {signal}) =>
      new Promise((_resolve, reject) => {
        signal?.addEventListener('abort', () => reject(signal.reason))
      })
    stub(browser)
    await getAgentToolHost()?.register({...tool, execute: waitForever}, options())

    const result = browser.getTool('studio_test').execute({}, {signal: caller.signal})
    caller.abort()

    expect(await result).toMatchObject({isError: true, code: 'ABORTED'})
  })
})
