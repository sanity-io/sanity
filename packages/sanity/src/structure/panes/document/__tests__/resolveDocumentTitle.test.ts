import {defineField, defineType, type ObjectSchemaType} from '@sanity/types'
import {describe, expect, test} from 'vitest'

import {createSchema} from '../../../../core/schema/createSchema'
import {getDocumentTitleFieldPath} from '../documentPanel/getDocumentTitleFieldPath'
import {resolveDocumentTitle} from '../resolveDocumentTitle'

const schema = createSchema({
  name: 'default',
  types: [
    defineType({
      name: 'titled',
      type: 'document',
      fields: [defineField({name: 'title', type: 'string'})],
    }),
    defineType({
      name: 'noTitleField',
      type: 'document',
      fields: [
        defineField({
          name: 'items',
          type: 'array',
          of: [{type: 'object', fields: [{name: 'amount', type: 'number'}]}],
        }),
      ],
    }),
    defineType({
      name: 'customPrepare',
      type: 'document',
      fields: [defineField({name: 'label', type: 'string'})],
      preview: {select: {label: 'label'}, prepare: ({label}) => ({title: label})},
    }),
    defineType({
      name: 'referenceTitle',
      type: 'document',
      fields: [defineField({name: 'author', type: 'reference', to: [{type: 'titled'}]})],
      preview: {select: {title: 'author.title'}},
    }),
  ],
})

function type(name: string): ObjectSchemaType {
  return schema.get(name) as ObjectSchemaType
}

describe('resolveDocumentTitle', () => {
  test('titled type with an empty title falls back to the pane title and stays focusable', () => {
    expect(getDocumentTitleFieldPath(type('titled'))).toEqual(['title'])
    expect(
      resolveDocumentTitle({
        previewTitle: undefined,
        paneTitle: 'Pane',
        schemaType: type('titled'),
      }),
    ).toBe('Pane')
  })

  test('type without a title field uses the pane title over the made-up title', () => {
    expect(getDocumentTitleFieldPath(type('noTitleField'))).toBeUndefined()
    expect(
      resolveDocumentTitle({
        previewTitle: 'items: [{amount: 1}]',
        paneTitle: 'Pane',
        schemaType: type('noTitleField'),
      }),
    ).toBe('Pane')
  })

  test('a filled title field wins', () => {
    expect(
      resolveDocumentTitle({previewTitle: 'Hello', paneTitle: 'Pane', schemaType: type('titled')}),
    ).toBe('Hello')
  })

  test('a non-empty custom prepare title is kept and an empty one falls back to the pane title', () => {
    expect(
      resolveDocumentTitle({
        previewTitle: 'Prepared',
        paneTitle: 'Pane',
        schemaType: type('customPrepare'),
      }),
    ).toBe('Prepared')
    expect(
      resolveDocumentTitle({
        previewTitle: undefined,
        paneTitle: 'Pane',
        schemaType: type('customPrepare'),
      }),
    ).toBe('Pane')
  })

  test('a title from a referenced document is kept', () => {
    expect(
      resolveDocumentTitle({
        previewTitle: 'Author name',
        paneTitle: 'Pane',
        schemaType: type('referenceTitle'),
      }),
    ).toBe('Author name')
  })

  test('without a pane title the preview title is used', () => {
    expect(
      resolveDocumentTitle({
        previewTitle: 'items: [{amount: 1}]',
        paneTitle: undefined,
        schemaType: type('noTitleField'),
      }),
    ).toBe('items: [{amount: 1}]')
  })
})
