import {defineField, defineType, isObjectSchemaType, type ObjectSchemaType} from '@sanity/types'
import {describe, expect, it} from 'vitest'

import {
  activeCardinalityOneRelease,
  activeScheduledRelease,
  archivedScheduledRelease,
  publishedASAPRelease,
  scheduledRelease,
} from '../../releases/__fixtures__/release.fixture'
import {createSchema} from '../../schema/createSchema'
import {isPerspectiveWriteable} from '../isPerspectiveWriteable'

const schema = createSchema({
  name: 'test',
  types: [
    defineType({
      name: 'article',
      type: 'document',
      fields: [defineField({name: 'title', type: 'string'})],
    }),
    defineType({
      name: 'settings',
      type: 'document',
      liveEdit: true,
      fields: [defineField({name: 'title', type: 'string'})],
    }),
  ],
})

const objectType = (name: string): ObjectSchemaType => {
  const type = schema.get(name)
  if (!isObjectSchemaType(type)) {
    throw new Error(`Expected object schema type ${name}`)
  }
  return type
}

const article = objectType('article')
const settings = objectType('settings')

describe('isPerspectiveWriteable', () => {
  it('refuses to decide when the schema type is missing', () => {
    expect(
      isPerspectiveWriteable({
        selectedPerspective: 'drafts',
        isDraftModelEnabled: true,
      }),
    ).toEqual({result: false, reason: 'INSUFFICIENT_DATA'})

    expect(
      isPerspectiveWriteable({
        selectedPerspective: scheduledRelease,
        isDraftModelEnabled: true,
      }),
    ).toEqual({result: false, reason: 'INSUFFICIENT_DATA'})
  })

  it('refuses an inactive release regardless of live-edit and drafts', () => {
    expect(
      isPerspectiveWriteable({
        selectedPerspective: scheduledRelease,
        isDraftModelEnabled: true,
        schemaType: settings,
      }),
    ).toEqual({result: false, reason: 'RELEASE_NOT_ACTIVE'})

    expect(
      isPerspectiveWriteable({
        selectedPerspective: archivedScheduledRelease,
        isDraftModelEnabled: true,
        schemaType: settings,
      }),
    ).toEqual({result: false, reason: 'RELEASE_NOT_ACTIVE'})

    expect(
      isPerspectiveWriteable({
        selectedPerspective: publishedASAPRelease,
        isDraftModelEnabled: true,
        schemaType: settings,
      }),
    ).toEqual({result: false, reason: 'RELEASE_NOT_ACTIVE'})
  })

  it('allows writing into an active release', () => {
    expect(
      isPerspectiveWriteable({
        selectedPerspective: activeScheduledRelease,
        isDraftModelEnabled: false,
        schemaType: article,
      }),
    ).toEqual({result: true})

    expect(
      isPerspectiveWriteable({
        selectedPerspective: activeCardinalityOneRelease,
        isDraftModelEnabled: false,
        schemaType: article,
      }),
    ).toEqual({result: true})
  })

  it('refuses published unless the type is live-edit', () => {
    expect(
      isPerspectiveWriteable({
        selectedPerspective: 'published',
        isDraftModelEnabled: true,
        schemaType: article,
      }),
    ).toEqual({result: false, reason: 'PUBLISHED_NOT_WRITEABLE'})
  })

  it('allows published when the type is live-edit', () => {
    expect(
      isPerspectiveWriteable({
        selectedPerspective: 'published',
        isDraftModelEnabled: false,
        schemaType: settings,
      }),
    ).toEqual({result: true})
  })

  it('refuses drafts when the draft model is off and the type is not live-edit', () => {
    expect(
      isPerspectiveWriteable({
        selectedPerspective: 'drafts',
        isDraftModelEnabled: false,
        schemaType: article,
      }),
    ).toEqual({result: false, reason: 'DRAFTS_NOT_WRITEABLE'})
  })

  it('allows drafts when the draft model is on', () => {
    expect(
      isPerspectiveWriteable({
        selectedPerspective: 'drafts',
        isDraftModelEnabled: true,
        schemaType: article,
      }),
    ).toEqual({result: true})
  })

  it('allows drafts when the type is live-edit even if the draft model is off', () => {
    expect(
      isPerspectiveWriteable({
        selectedPerspective: 'drafts',
        isDraftModelEnabled: false,
        schemaType: settings,
      }),
    ).toEqual({result: true})
  })

  it('treats a non-system perspective name as writeable', () => {
    expect(
      isPerspectiveWriteable({
        selectedPerspective: 'rActive',
        isDraftModelEnabled: false,
        schemaType: article,
      }),
    ).toEqual({result: true})
  })
})
