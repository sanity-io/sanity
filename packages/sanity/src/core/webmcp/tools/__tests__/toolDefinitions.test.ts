import {describe, expect, test} from 'vitest'

import {createStudioTools} from '../createStudioTools'
import {createToolTestRuntime} from './createToolTestRuntime'

const tools = createStudioTools(createToolTestRuntime().runtime, [])

describe('built-in tools', () => {
  test('are registered', () => {
    expect(tools.map(({name}) => name)).toEqual(
      expect.arrayContaining([
        'studio_get_context',
        'studio_open',
        'studio_describe_schema',
        'studio_find_documents',
        'studio_get_document',
      ]),
    )
  })

  test.each(tools)('$name has a short definition', ({name, title, description, inputSchema}) => {
    const parameters = Object.values(inputSchema.properties)

    expect(description.length).toBeLessThanOrEqual(500)
    expect(
      parameters.filter((parameter) => String(parameter.description).length > 150),
    ).toHaveLength(0)
    expect(JSON.stringify({name, title, description, inputSchema}).length).toBeLessThanOrEqual(1200)
  })

  test('stay within 9,000 characters together', () => {
    const definitions = tools.map(({name, title, description, inputSchema}) => ({
      name,
      title,
      description,
      inputSchema,
    }))
    expect(JSON.stringify(definitions).length).toBeLessThanOrEqual(9000)
  })
})
