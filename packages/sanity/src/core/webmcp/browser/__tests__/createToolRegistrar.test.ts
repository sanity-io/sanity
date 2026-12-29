import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'

import {
  createFakeBrowserApi,
  removeBrowserApis,
  stubModelContext,
} from '../../__tests__/fakeBrowserApi'
import {type AgentTool} from '../../types'
import {createToolRegistrar} from '../createToolRegistrar'
import {createModelContextHost} from '../modelContextHost'

const createTool = (name: string, tool: Partial<AgentTool> = {}): AgentTool => ({
  name,
  description: name,
  inputSchema: {type: 'object', properties: {}},
  execute: () => name,
  ...tool,
})

const setup = () => {
  const browser = createFakeBrowserApi()
  stubModelContext(browser)
  const host = createModelContextHost()
  if (!host) throw new Error('Expected a host')
  return {browser, registrar: createToolRegistrar(host)}
}

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  removeBrowserApis()
  vi.restoreAllMocks()
})

describe('sync', () => {
  test('adds and removes only what changed', () => {
    const {browser, registrar} = setup()
    const kept = createTool('kept')

    registrar.sync([kept, createTool('removed')])
    registrar.sync([kept, createTool('added')])

    expect(browser.listNames()).toEqual(['added', 'kept'])
    expect(browser.registerTool).toHaveBeenCalledTimes(3)
  })

  test('replaces a tool that changed under the same name', async () => {
    const {browser, registrar} = setup()

    registrar.sync([createTool('a', {execute: () => 'old'})])
    registrar.sync([createTool('a', {execute: () => 'new'})])

    expect(await browser.getTool('a').execute({})).toBe('new')
    expect(console.warn).not.toHaveBeenCalled()
  })

  test('offers the first of two tools with one name, and the second once the first is gone', async () => {
    const {browser, registrar} = setup()
    const first = createTool('a', {execute: () => 'first'})
    const second = createTool('a', {execute: () => 'second'})

    registrar.sync([first, second])
    registrar.sync([first, second, createTool('b')])
    expect(await browser.getTool('a').execute({})).toBe('first')
    expect(console.warn).toHaveBeenCalledTimes(1)

    registrar.sync([second])
    expect(await browser.getTool('a').execute({})).toBe('second')
  })

  test('leaves a name that other code on the page has taken, and tries again later', async () => {
    const {browser, registrar} = setup()
    const other = new AbortController()
    const foreign = {name: 'a', execute: async () => 'foreign'}
    await browser.registerTool(foreign, {signal: other.signal})
    const tools = [createTool('a'), createTool('b')]

    registrar.sync(tools)
    await vi.waitFor(() => expect(console.warn).toHaveBeenCalledTimes(1))
    expect(browser.getTool('a')).toBe(foreign)
    expect(browser.listNames()).toEqual(['a', 'b'])

    other.abort()
    registrar.sync(tools)
    expect(await browser.getTool('a').execute({})).toBe('a')
  })

  test('reports a page that does not allow tools once', async () => {
    const {browser, registrar} = setup()
    browser.registerTool.mockRejectedValue(new DOMException('Disallowed', 'NotAllowedError'))

    registrar.sync([createTool('a'), createTool('b')])

    await vi.waitFor(() => expect(console.warn).toHaveBeenCalledTimes(1))
    expect(console.warn).toHaveBeenCalledWith(
      'This page does not allow WebMCP tools',
      expect.any(DOMException),
    )
  })

  test('survives a browser API that throws synchronously', async () => {
    const {browser, registrar} = setup()
    browser.registerTool.mockImplementation(() => {
      throw new TypeError('Changed again')
    })

    expect(() => registrar.sync([createTool('a')])).not.toThrow()
    await vi.waitFor(() => expect(console.warn).toHaveBeenCalledTimes(1))
  })

  test('does not abort a running call when its tool is removed', () => {
    const {browser, registrar} = setup()
    const execute = vi.fn<AgentTool['execute']>()
    registrar.sync([createTool('a', {execute})])
    void browser.getTool('a').execute({})

    registrar.sync([])

    expect(browser.listNames()).toEqual([])
    expect(execute.mock.calls[0][1].signal?.aborted).toBe(false)
  })
})

describe('dispose', () => {
  test('removes every tool, stays empty and reports nothing', async () => {
    const {browser, registrar} = setup()

    registrar.sync([createTool('a'), createTool('b')])
    registrar.dispose()
    registrar.sync([createTool('c')])
    await Promise.resolve()

    expect(browser.listNames()).toEqual([])
    expect(console.warn).not.toHaveBeenCalled()
  })

  test('aborts running calls and refuses late ones', async () => {
    const {browser, registrar} = setup()
    const execute = vi.fn<AgentTool['execute']>()
    registrar.sync([createTool('a', {execute})])
    const {execute: call} = browser.getTool('a')
    void call({}, {signal: new AbortController().signal})

    registrar.dispose()

    expect(execute.mock.calls[0][1].signal?.aborted).toBe(true)
    expect(await call({})).toMatchObject({isError: true, code: 'WORKSPACE_CLOSED'})
    expect(execute).toHaveBeenCalledTimes(1)
  })
})

test('passes on the signal of the caller', () => {
  const {browser, registrar} = setup()
  const caller = new AbortController()
  const execute = vi.fn<AgentTool['execute']>()
  registrar.sync([createTool('a', {execute})])
  void browser.getTool('a').execute({}, {signal: caller.signal})

  caller.abort()

  expect(execute.mock.calls[0][1].signal?.aborted).toBe(true)
})
