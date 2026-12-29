import {defineField} from '@sanity/types'
import {describe, expect, test, vi} from 'vitest'

import {defineCapability} from '../../defineCapability'
import {type CapabilityOutcome, type WebMcpRuntime} from '../../types'
import {createCapabilityTool} from '../createCapabilityTool'

const base = {name: 'request_review', title: 'Request review', description: 'Asks for a review.'}
const input = [
  defineField({name: 'reviewer', type: 'string', validation: (rule) => rule.required()}),
]
const run = () => null
const documentCapability = defineCapability({...base, target: 'document', input, run})
const signal = new AbortController().signal

const createRuntime = (outcome: CapabilityOutcome) => {
  const runCapability = vi.fn().mockResolvedValue(outcome)
  return {runCapability} satisfies Pick<WebMcpRuntime, 'runCapability'>
}
const completed: CapabilityOutcome = {status: 'completed', result: 1}

describe('createCapabilityTool', () => {
  test('returns null when the capability is not for agents', () => {
    const capability = defineCapability({
      ...base,
      target: 'studio',
      run,
      surfaces: {agent: false},
    })

    expect(createCapabilityTool(capability, createRuntime(completed))).toBeNull()
  })

  test('adds the target to the input of a document capability', () => {
    const capability = defineCapability({
      ...base,
      target: 'document',
      documentTypes: ['article', 'page'],
      effect: 'modifies',
      input,
      run,
    })

    expect(createCapabilityTool(capability, createRuntime(completed))).toMatchObject({
      name: 'request_review',
      title: 'Request review',
      description: 'Asks for a review. Document types: article, page.',
      effect: 'modifies',
      isOutputUntrusted: true,
      inputSchema: {
        properties: {
          documentId: {type: 'string'},
          version: {type: 'string'},
          reviewer: {type: 'string'},
        },
        required: ['documentId', 'reviewer'],
        additionalProperties: false,
      },
    })
  })

  test('separates the target from the input', async () => {
    const runtime = createRuntime(completed)
    const tool = createCapabilityTool(documentCapability, runtime)

    await tool?.execute({documentId: 'a', version: 'drafts', reviewer: 'b'}, {signal})

    expect(runtime.runCapability).toHaveBeenCalledWith({
      capability: documentCapability,
      surface: 'agent',
      input: {reviewer: 'b'},
      target: {documentId: 'a', version: 'drafts'},
      signal,
    })
  })

  test('has no target when the capability is for the Studio', async () => {
    const runtime = createRuntime(completed)
    const capability = defineCapability({...base, target: 'studio', input, run})
    const tool = createCapabilityTool(capability, runtime)

    await tool?.execute({reviewer: 'b'}, {signal})

    expect(tool?.inputSchema.required).toEqual(['reviewer'])
    expect(runtime.runCapability).toHaveBeenCalledWith({
      capability,
      surface: 'agent',
      input: {reviewer: 'b'},
      signal,
    })
  })

  test('does not run without a document', async () => {
    const runtime = createRuntime(completed)
    const tool = createCapabilityTool(documentCapability, runtime)

    await expect(tool?.execute({documentId: ''}, {signal})).rejects.toMatchObject({
      code: 'INVALID_INPUT',
    })
    expect(runtime.runCapability).not.toHaveBeenCalled()
  })

  test('throws a blocked outcome, so that it is reported like any other error', async () => {
    const blocked: CapabilityOutcome = {status: 'blocked', code: 'USER_DECLINED', message: 'No'}
    const tool = createCapabilityTool(documentCapability, createRuntime(blocked))

    await expect(tool?.execute({documentId: 'a'}, {signal})).rejects.toMatchObject({
      code: 'USER_DECLINED',
      message: 'No',
    })
  })

  test.each<CapabilityOutcome>([
    completed,
    {status: 'started', message: 'Started'},
    {status: 'needs_user', message: 'Finish it in the Studio'},
    {status: 'unknown', message: 'It may have been saved'},
  ])('returns the outcome $status', async (outcome) => {
    const tool = createCapabilityTool(documentCapability, createRuntime(outcome))

    expect(await tool?.execute({documentId: 'a'}, {signal})).toEqual(outcome)
  })
})
