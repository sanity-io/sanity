import {type Schema as SanitySchema} from '@sanity/types'
import {describe, expect, test} from 'vitest'

import {Schema} from '../legacy/Schema'
import {builtinTypes} from '../sanity/builtinTypes'
import {extractManifestSchemaTypes} from './extractManifestSchemaTypes'
import {type ManifestSchemaType} from './manifestTypes'

function extract(types: Record<string, unknown>[]): ManifestSchemaType[] {
  const schema = Schema.compile({
    name: 'studio',
    parent: Schema.compile({name: 'builtin', types: builtinTypes}),
    types,
  })
  return JSON.parse(JSON.stringify(extractManifestSchemaTypes(schema as SanitySchema)))
}

describe('extractManifestSchemaTypes preview', () => {
  test('serializes preview.select of a user type and drops prepare', () => {
    const [article] = extract([
      {
        name: 'article',
        type: 'document',
        fields: [
          {name: 'heading', type: 'string'},
          {name: 'category', type: 'string'},
        ],
        preview: {
          select: {title: 'heading', subtitle: 'category'},
          prepare: ({title}: {title: string}) => ({title: title.toUpperCase()}),
        },
      },
    ])

    expect(article.preview).toEqual({select: {title: 'heading', subtitle: 'category'}})
  })

  test('serializes the legacy array form of select as a record', () => {
    const [article] = extract([
      {
        name: 'article',
        type: 'document',
        fields: [{name: 'heading', type: 'string'}],
        preview: {select: ['heading']},
      },
    ])

    expect(article.preview).toEqual({select: {heading: 'heading'}})
  })

  test('serializes preview.select of nested object fields', () => {
    const [article] = extract([
      {
        name: 'article',
        type: 'document',
        fields: [
          {
            name: 'author',
            type: 'object',
            fields: [{name: 'name', type: 'string'}],
            preview: {select: {title: 'name'}},
          },
        ],
      },
    ])

    expect(article.fields?.[0].preview).toEqual({select: {title: 'name'}})
  })

  test('omits preview when the type does not declare one', () => {
    const [article] = extract([
      {
        name: 'article',
        type: 'document',
        fields: [
          {name: 'category', type: 'string'},
          {name: 'cover', type: 'image'},
          {name: 'details', type: 'object', fields: [{name: 'note', type: 'string'}]},
        ],
      },
    ])

    expect(article).not.toHaveProperty('preview')
    for (const field of article.fields ?? []) {
      expect(field).not.toHaveProperty('preview')
    }
  })

  test('omits preview when it has no select', () => {
    const [article] = extract([
      {
        name: 'article',
        type: 'document',
        fields: [{name: 'heading', type: 'string'}],
        preview: {prepare: () => ({title: 'static'})},
      },
    ])

    expect(article).not.toHaveProperty('preview')
  })

  describe('on a reference to another named type', () => {
    const link = {
      name: 'link',
      type: 'object',
      fields: [
        {name: 'href', type: 'string'},
        {name: 'label', type: 'string'},
      ],
    }
    const linkWithPreview = {...link, preview: {select: {title: 'href'}}}
    const preview = {select: {title: 'label'}, prepare: () => ({title: 'static'})}

    function extractFields(fields: Record<string, unknown>[], types: Record<string, unknown>[]) {
      const manifest = extract([...types, {name: 'article', type: 'document', fields}])
      return manifest.find((type) => type.name === 'article')?.fields ?? []
    }

    test.each([
      ['declares a preview', linkWithPreview],
      ['declares no preview', link],
    ])('keeps the preview declared on a field when the named type %s', (_, named) => {
      const [internalLink, plain] = extractFields(
        [
          {name: 'internalLink', type: 'link', preview},
          {name: 'plain', type: 'link'},
        ],
        [named],
      )

      expect(internalLink).toMatchObject({type: 'link', preview: {select: {title: 'label'}}})
      // The sibling field still gets what the named type declares, and never an inferred preview
      expect(plain.preview).toEqual('preview' in named ? named.preview : undefined)
    })

    test('keeps the preview declared on array members, annotations and inline objects', () => {
      const member = {name: 'internalLink', type: 'link', preview}
      const [links, body] = extractFields(
        [
          {name: 'links', type: 'array', of: [member]},
          {
            name: 'body',
            type: 'array',
            of: [{type: 'block', marks: {annotations: [member]}, of: [member]}],
          },
        ],
        [linkWithPreview],
      )

      const expected = {select: {title: 'label'}}
      expect(links.of?.[0].preview).toEqual(expected)
      expect(body.of?.[0].marks?.annotations?.[0].preview).toEqual(expected)
      expect(body.of?.[0].of?.[0].preview).toEqual(expected)
    })

    test('keeps the preview declared on a field that uses a named image, file or block type', () => {
      const names = ['image', 'file', 'block']
      const fields = extractFields(
        names.map((name) => ({name, type: `${name}Type`, preview: {select: {title: 'label'}}})),
        names.map((name) => ({name: `${name}Type`, type: name})),
      )

      expect(fields.map((field) => field.preview)).toEqual(
        names.map(() => ({select: {title: 'label'}})),
      )
    })

    test('inherits the closest declared preview through a chain of named types', () => {
      const [field] = extractFields(
        [{name: 'field', type: 'fancyLink'}],
        [linkWithPreview, {name: 'fancyLink', type: 'link', preview}],
      )

      expect(field.preview).toEqual({select: {title: 'label'}})
    })

    test('falls back to the named type when the declared preview has no select', () => {
      const fields = [{name: 'field', type: 'link', preview: {prepare: preview.prepare}}]

      expect(extractFields(fields, [linkWithPreview])[0].preview).toEqual({
        select: {title: 'href'},
      })
      expect(extractFields(fields, [link])[0]).not.toHaveProperty('preview')
    })

    test('does not change the preview of the compiled type', () => {
      const schema = Schema.compile({
        name: 'studio',
        types: [
          linkWithPreview,
          {name: 'holder', type: 'object', fields: [{name: 'field', type: 'link', preview}]},
        ],
      })

      expect(schema.get('holder').fields[0].type.preview).toEqual({select: {title: 'href'}})
    })
  })
})
