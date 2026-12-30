import {defineField, defineType} from '@sanity/types'
import {describe, expect, test} from 'vitest'

import {createSchema} from '../../../schema/createSchema'
import {createDescribeSchemaTool} from '../describeSchema'
import {callTool, createToolTestRuntime} from './createToolTestRuntime'

describe('studio_describe_schema', () => {
  test('lists the document types', async () => {
    const {runtime} = createToolTestRuntime()

    expect(await callTool(createDescribeSchemaTool, runtime)).toEqual({
      total: 3,
      types: expect.arrayContaining([{name: 'article', title: 'News story'}, {name: 'author'}]),
    })
  })

  test('describes the fields of a type', async () => {
    const {runtime} = createToolTestRuntime()

    expect(await callTool(createDescribeSchemaTool, runtime, {type: 'article'})).toEqual({
      type: 'article',
      title: 'News story',
      fieldsTotal: 7,
      fields: [
        {name: 'title', type: 'string', required: true},
        {name: 'status', type: 'string', options: ['draft', {value: 'live', title: 'On the site'}]},
        expect.objectContaining({name: 'slug', type: 'slug', readOnly: 'conditional'}),
        {name: 'body', type: 'text', description: 'The story itself'},
        {name: 'author', type: 'reference', to: ['author']},
        {name: 'seo', type: 'object', fields: ['metaTitle']},
        {name: 'content', type: 'array', of: ['hero', 'quote']},
      ],
    })
  })

  test.each([
    ['seo', [{name: 'metaTitle', type: 'string', title: 'Search title'}]],
    ['content.hero', [{name: 'heading', type: 'string', hidden: true}]],
    ['content[0].quote', [{name: 'text', type: 'text'}]],
  ])('describes what is at the path %s', async (path, fields) => {
    const {runtime} = createToolTestRuntime()

    expect(
      await callTool(createDescribeSchemaTool, runtime, {type: 'article', path}),
    ).toMatchObject({documentType: 'article', path, fields})
  })

  test('describes a field that holds no other fields', async () => {
    const {runtime} = createToolTestRuntime()

    expect(
      await callTool(createDescribeSchemaTool, runtime, {type: 'article', path: 'title'}),
    ).toEqual({documentType: 'article', path: 'title', type: 'string', required: true})
  })

  test('names what exists when a type or a path does not', async () => {
    const {runtime} = createToolTestRuntime()

    expect(await callTool(createDescribeSchemaTool, runtime, {type: 'post'})).toMatchObject({
      isError: true,
      code: 'INVALID_INPUT',
      message: expect.stringContaining('article'),
    })
    expect(
      await callTool(createDescribeSchemaTool, runtime, {type: 'article', path: 'seo.nope'}),
    ).toMatchObject({code: 'INVALID_INPUT', message: expect.stringContaining('metaTitle')})
  })

  test('pages through a large type within the default length', async () => {
    const {runtime, state} = createToolTestRuntime()
    state.workspace.schema = createSchema({
      name: 'large',
      types: [
        defineType({
          name: 'large',
          type: 'document',
          fields: Array.from({length: 80}, (_, index) =>
            defineField({name: `field${index}`, type: 'string', description: 'x'.repeat(200)}),
          ),
        }),
      ],
    })

    const first = await callTool(createDescribeSchemaTool, runtime, {type: 'large'})
    expect(JSON.stringify(first).length).toBeLessThanOrEqual(1500)
    expect(first).toMatchObject({fieldsTotal: 80, nextOffset: expect.any(Number)})
    expect(
      await callTool(createDescribeSchemaTool, runtime, {type: 'large', offset: 79}),
    ).toMatchObject({fields: [{name: 'field79'}]})
  })
})
