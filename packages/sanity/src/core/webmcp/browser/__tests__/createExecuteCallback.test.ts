import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'

import {CapabilityError} from '../../errors'
import {type AgentTool} from '../../types'
import {createExecuteCallback} from '../createExecuteCallback'

const createTool = (tool: Partial<AgentTool>): AgentTool => ({
  name: 'studio_test',
  description: 'Tests',
  inputSchema: {type: 'object', properties: {}},
  execute: (input) => input,
  ...tool,
})

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('results', () => {
  test.each([
    ['an object', {a: [1, null]}, {a: [1, null]}],
    ['nothing', undefined, null],
    ['a function', () => {}, null],
    ['a date', {at: new Date(0)}, {at: '1970-01-01T00:00:00.000Z'}],
  ])('turns %s into JSON', async (_label, value, expected) => {
    const call = createExecuteCallback(createTool({execute: async () => value}))

    expect(await call({})).toEqual(expected)
  })

  test.each([
    ['a BigInt', {value: 1n}],
    ['a circular object', Object.assign([], {0: globalThis})],
  ])('reports %s as an invalid result', async (_label, value) => {
    const call = createExecuteCallback(createTool({execute: () => value}))

    expect(await call({})).toMatchObject({isError: true, code: 'INVALID_RESULT'})
  })
})

describe('errors', () => {
  test('keeps the code of a guard and does not log it', async () => {
    const execute = () => {
      throw new CapabilityError('READ_ONLY_FIELD', '"legalNote" is read-only')
    }

    expect(await createExecuteCallback(createTool({execute}))({})).toEqual({
      isError: true,
      code: 'READ_ONLY_FIELD',
      message: '"legalNote" is read-only',
    })
    expect(console.error).not.toHaveBeenCalled()
  })

  test('returns an unknown outcome as a result, so that it is not retried', async () => {
    const execute = () => {
      throw new CapabilityError('TIMED_OUT', 'It may have been sent', {status: 'unknown'})
    }

    expect(await createExecuteCallback(createTool({execute}))({})).toEqual({
      status: 'unknown',
      code: 'TIMED_OUT',
      message: 'It may have been sent',
    })
  })

  test.each([
    ['an error', new TypeError('No such reviewer'), 'No such reviewer'],
    ['a string', 'No such reviewer', 'No such reviewer'],
  ])('reports %s thrown by a tool, and logs it', async (_label, error, message) => {
    const call = createExecuteCallback(createTool({execute: () => Promise.reject(error)}))

    expect(await call({})).toEqual({isError: true, code: 'TOOL_FAILED', message})
    expect(console.error).toHaveBeenCalledWith('The WebMCP tool "studio_test" failed', error)
  })

  test('reports a cancelled call', async () => {
    const controller = new AbortController()
    const execute: AgentTool['execute'] = async (_input, {signal}) => {
      controller.abort()
      signal?.throwIfAborted()
    }
    const call = createExecuteCallback(createTool({execute}))

    expect(await call({}, {signal: controller.signal})).toMatchObject({
      isError: true,
      code: 'ABORTED',
    })
  })
})

describe('input', () => {
  const tool = createTool({
    inputSchema: {
      type: 'object',
      properties: {
        id: {type: 'string'},
        limit: {type: 'integer'},
        order: {type: 'string', enum: ['asc', 'desc']},
        since: {type: ['string', 'null']},
        tags: {type: 'array'},
        filter: {type: 'object'},
        isDraft: {type: 'boolean'},
        score: {type: 'number'},
        anything: {},
      },
      required: ['id'],
      additionalProperties: false,
    },
  })
  const call = createExecuteCallback(tool)

  test('passes valid input on', async () => {
    const input = {
      id: 'a',
      limit: 1,
      order: 'asc',
      since: null,
      tags: [],
      filter: {},
      isDraft: false,
      score: 0.5,
      anything: [1],
    }

    expect(await call(input)).toEqual(input)
  })

  test('treats missing input as empty', async () => {
    expect(await createExecuteCallback(createTool({}))(undefined)).toEqual({})
  })

  test('lets unknown properties through unless the schema forbids them', async () => {
    expect(await createExecuteCallback(createTool({}))({extra: 1})).toEqual({extra: 1})
  })

  test.each([
    [{}, '"id" is required'],
    [{id: 1}, '"id" must be of type string'],
    [{id: 'a', limit: 1.5}, '"limit" must be of type integer'],
    [{id: 'a', order: 'up'}, '"order" must be one of ["asc","desc"]'],
    [{id: 'a', since: 1}, '"since" must be of type string or null'],
    [{id: 'a', tags: {}}, '"tags" must be of type array'],
    [{id: 'a', filter: []}, '"filter" must be of type object'],
    [{id: 'a', isDraft: 'no'}, '"isDraft" must be of type boolean'],
    [{id: 'a', constructor: 1}, '"constructor" is not a known property'],
    [{limit: '1'}, '"id" is required. "limit" must be of type integer'],
    [[], 'The input must be an object'],
    ['text', 'The input must be an object'],
  ])('rejects %j', async (input, message) => {
    expect(await call(input)).toEqual({isError: true, code: 'INVALID_INPUT', message})
  })
})
