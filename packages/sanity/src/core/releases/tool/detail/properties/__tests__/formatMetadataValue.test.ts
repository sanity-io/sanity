import {
  defineArrayMember,
  defineField,
  type FieldDefinition,
  type ObjectField,
  type SchemaType,
} from '@sanity/types'
import {describe, expect, it} from 'vitest'

import {createSchema} from '../../../../../schema/createSchema'
import {getCustomMetadataType} from '../../../../metadata/getCustomMetadataType'
import {releaseMetadataSchema} from '../../../../schema/releaseMetadata'
import {formatMetadataValue, hasMetadataRow, type MetadataFormatters} from '../formatMetadataValue'

const formatters: MetadataFormatters = {
  number: new Intl.NumberFormat('en-US'),
  date: new Intl.DateTimeFormat('en-US', {dateStyle: 'medium', timeZone: 'UTC'}),
  datetime: new Intl.DateTimeFormat('en-US', {dateStyle: 'medium', timeStyle: 'short'}),
  yes: 'Yes',
  no: 'No',
}

function compiledType(field: FieldDefinition): SchemaType {
  const schema = createSchema({
    name: 'test',
    types: [
      {name: 'author', type: 'document', fields: [{name: 'name', type: 'string'}]},
      releaseMetadataSchema({fields: [field]}),
    ],
  })
  const type = getCustomMetadataType(schema)?.customFields[0]?.type
  if (!type) throw new Error(`field "${field.name}" did not compile`)
  return type
}

function format(
  field: FieldDefinition,
  value: unknown,
  isFieldHidden: (nested: ObjectField) => boolean = () => false,
) {
  return formatMetadataValue({type: compiledType(field), value, formatters, isFieldHidden})
}

describe('formatMetadataValue', () => {
  it('shows the title of a list option given as a string or an object', () => {
    const channel = defineField({
      name: 'channel',
      type: 'string',
      options: {list: ['email', {title: 'Web site', value: 'web'}]},
    })

    expect(format(channel, 'email')).toEqual({status: 'value', text: 'email'})
    expect(format(channel, 'web')).toEqual({status: 'value', text: 'Web site'})
    expect(format(channel, 'unlisted')).toEqual({status: 'value', text: 'unlisted'})
  })

  it('formats a date without shifting it to the viewer time zone', () => {
    const day = defineField({name: 'day', type: 'date'})

    expect(format(day, '2026-01-01')).toEqual({status: 'value', text: 'Jan 1, 2026'})
    expect(format(day, 'next week')).toEqual({
      status: 'unsupported',
      reason: '"next week" is not a YYYY-MM-DD date',
    })
  })

  it('reports a datetime that does not parse', () => {
    expect(format(defineField({name: 'at', type: 'datetime'}), 'soon')).toEqual({
      status: 'unsupported',
      reason: '"soon" is not a date and time',
    })
  })

  it('reports a number that is not finite', () => {
    expect(format(defineField({name: 'budget', type: 'number'}), Number.NaN)).toEqual({
      status: 'unsupported',
      reason: 'expected a number value, but received number',
    })
  })

  it('lists only the set, visible fields of an object', () => {
    const signOff = defineField({
      name: 'signOff',
      type: 'object',
      fields: [
        defineField({name: 'reviewer', title: 'Reviewer', type: 'string'}),
        defineField({name: 'note', title: 'Note', type: 'string'}),
        defineField({name: 'approved', title: 'Approved', type: 'boolean'}),
      ],
    })

    expect(
      format(
        signOff,
        {reviewer: 'Ana Silva', note: 'Secret', approved: true},
        (field) => field.name === 'note',
      ),
    ).toEqual({status: 'value', text: 'Reviewer: Ana Silva · Approved: Yes'})
    expect(format(signOff, {note: ''})).toEqual({status: 'empty'})
  })

  describe('an object with a nested object', () => {
    const outer = defineField({
      name: 'outer',
      type: 'object',
      fields: [
        defineField({name: 'name', title: 'Name', type: 'string'}),
        defineField({
          name: 'inner',
          type: 'object',
          fields: [defineField({name: 'detail', type: 'string'})],
        }),
      ],
    })

    it('is empty while unset', () => {
      expect(format(outer, undefined)).toEqual({status: 'empty'})
    })

    it('shows its other fields and omits the nested object', () => {
      expect(format(outer, {name: 'x', inner: {detail: 'y'}})).toEqual({
        status: 'value',
        text: 'Name: x',
      })
    })

    it('is empty when only the nested object is set', () => {
      expect(format(outer, {inner: {detail: 'y'}})).toEqual({status: 'empty'})
    })
  })

  describe('an object with a nested field that has no one-line form', () => {
    const signOff = defineField({
      name: 'signOff',
      type: 'object',
      fields: [
        defineField({name: 'reviewer', title: 'Reviewer', type: 'string'}),
        defineField({name: 'author', type: 'reference', to: [{type: 'author'}]}),
        defineField({name: 'budget', title: 'Budget', type: 'number'}),
      ],
    })
    const omitted = 'field "author": type "reference" cannot be shown on one line'

    it('shows the other fields and says what is left out', () => {
      expect(format(signOff, {reviewer: 'Ana Silva', author: {_ref: 'a'}, budget: 'lots'})).toEqual(
        {
          status: 'value',
          text: 'Reviewer: Ana Silva',
          omitted: `${omitted}; field "budget": expected a number value, but received string`,
        },
      )
    })

    it('is empty when the other fields are unset', () => {
      expect(format(signOff, {author: {_ref: 'a'}})).toEqual({status: 'empty', omitted})
    })

    it('is unsupported when it has no other field', () => {
      const onlyReference = defineField({
        name: 'signOff',
        type: 'object',
        fields: [defineField({name: 'author', type: 'reference', to: [{type: 'author'}]})],
      })

      expect(format(onlyReference, {author: {_ref: 'a'}})).toEqual({
        status: 'unsupported',
        reason: omitted,
      })
    })
  })

  it.each([
    defineField({name: 'author', type: 'reference', to: [{type: 'author'}]}),
    defineField({name: 'cover', type: 'image'}),
    defineField({name: 'brief', type: 'file'}),
    defineField({name: 'tags', type: 'array', of: [defineArrayMember({type: 'string'})]}),
  ])('reports a $type field', (field) => {
    expect(format(field, {})).toEqual({
      status: 'unsupported',
      reason: `type "${field.type}" cannot be shown on one line`,
    })
  })

  describe('hasMetadataRow', () => {
    it('is false for an object whose fields are all nested objects', () => {
      const onlyNested = defineField({
        name: 'onlyNested',
        type: 'object',
        fields: [
          defineField({
            name: 'inner',
            type: 'object',
            fields: [defineField({name: 'detail', type: 'string'})],
          }),
        ],
      })

      expect(hasMetadataRow(compiledType(onlyNested))).toBe(false)
    })

    it('is true for scalars and for objects with a scalar field', () => {
      const mixed = defineField({
        name: 'mixed',
        type: 'object',
        fields: [
          defineField({name: 'name', type: 'string'}),
          defineField({name: 'inner', type: 'object', fields: [{name: 'detail', type: 'string'}]}),
        ],
      })

      expect(hasMetadataRow(compiledType(defineField({name: 'note', type: 'string'})))).toBe(true)
      expect(hasMetadataRow(compiledType(mixed))).toBe(true)
    })
  })

  it('reports a value whose shape does not match an object type', () => {
    const signOff = defineField({
      name: 'signOff',
      type: 'object',
      fields: [defineField({name: 'reviewer', type: 'string'})],
    })

    expect(format(signOff, ['Ana'])).toEqual({
      status: 'unsupported',
      reason: 'expected a object value, but received array',
    })
  })
})
