import {defineArrayMember, defineField} from '@sanity/types'
import {describe, expect, it} from 'vitest'

import {type ReleaseMetadataConfig} from '../../../config/types'
import {createSchema} from '../../../schema/createSchema'
import {RELEASE_METADATA_TYPE_NAME, releaseMetadataSchema} from '../../schema/releaseMetadata'
import {getCustomMetadataType} from '../getCustomMetadataType'

function schemaWithMetadata(config?: ReleaseMetadataConfig) {
  return createSchema({name: 'test', types: [releaseMetadataSchema(config)]})
}

describe('getCustomMetadataType', () => {
  it('returns the configured fields of any type, without the core fields', () => {
    const schema = schemaWithMetadata({
      fieldsets: [{name: 'review', title: 'Review'}],
      groups: [{name: 'legal', title: 'Legal'}],
      fields: [
        defineField({name: 'note', type: 'string', fieldset: 'review'}),
        defineField({name: 'approved', type: 'boolean', group: 'legal'}),
        defineField({name: 'tags', type: 'array', of: [defineArrayMember({type: 'string'})]}),
      ],
    })

    const customType = getCustomMetadataType(schema)

    expect(customType?.schemaType).toBe(schema.get(RELEASE_METADATA_TYPE_NAME))
    expect(customType?.customFields.map((field) => field.name)).toEqual([
      'note',
      'approved',
      'tags',
    ])
  })

  it('returns null when no field is configured', () => {
    expect(getCustomMetadataType(schemaWithMetadata())).toBeNull()
  })

  it('returns null when the schema has no release metadata type', () => {
    expect(getCustomMetadataType(createSchema({name: 'test', types: []}))).toBeNull()
  })
})
