import {extractManifestSchemaTypes, extractSchema} from '@sanity/schema/_internal'
import {
  defineField,
  type FieldDefinition,
  isObjectSchemaType,
  isReferenceSchemaType,
} from '@sanity/types'
import {validateDocument} from '@sanity/validation'
import {describe, expect, it, vi} from 'vitest'

import {getMockWorkspace} from '../../../../../test/testUtils/getMockWorkspaceFromConfig'
import {type Workspace} from '../../../config/types'
import {getSearchableOmnisearchTypes} from '../../../studio/components/navbar/search/utils/selectors'
import {RELEASE_DOCUMENT_TYPE} from '../../store/constants'
import {RELEASE_METADATA_TYPE_NAME, releaseMetadataSchema} from '../releaseMetadata'

const CORE_FIELD_NAMES = ['title', 'description', 'releaseType', 'intendedPublishAt', 'cardinality']

const legalNote = defineField({name: 'legalNote', title: 'Legal note', type: 'string'})
const owner = defineField({name: 'owner', title: 'Owner', type: 'string'})

function metadataType(workspace: Workspace) {
  const type = workspace.schema.get(RELEASE_METADATA_TYPE_NAME)
  if (!isObjectSchemaType(type)) throw new Error('Expected sanity.releaseMetadata to be an object')
  return type
}

function fieldNames(workspace: Workspace): string[] {
  return metadataType(workspace).fields.map((field) => field.name)
}

describe('release schema types from the releases plugin', () => {
  it('adds the release document and its metadata with only the core fields by default', async () => {
    const workspace = await getMockWorkspace()

    const release = workspace.schema.get(RELEASE_DOCUMENT_TYPE)
    expect(release?.type?.name).toBe('document')
    const metadataField = isObjectSchemaType(release)
      ? release.fields.find((field) => field.name === 'metadata')
      : undefined
    expect(metadataField?.type.name).toBe(RELEASE_METADATA_TYPE_NAME)
    expect(fieldNames(workspace)).toEqual(CORE_FIELD_NAMES)
  })

  it('adds the fields, fieldsets and groups of plugins and the root config after the core fields', async () => {
    const workspace = await getMockWorkspace({
      config: {
        plugins: [
          {
            name: 'legal-plugin',
            releases: {
              metadata: {
                fieldsets: [{name: 'review', title: 'Review'}],
                fields: [{...legalNote, fieldset: 'review'}],
              },
            },
          },
        ],
        releases: {
          enabled: true,
          metadata: {
            groups: [{name: 'ownership', title: 'Ownership'}],
            fields: [{...owner, group: 'ownership'}],
          },
        },
      },
    })

    const type = metadataType(workspace)
    expect(fieldNames(workspace)).toEqual([...CORE_FIELD_NAMES, 'legalNote', 'owner'])
    expect(type.fieldsets?.some((fieldset) => !fieldset.single && fieldset.name === 'review')).toBe(
      true,
    )
    expect(type.groups?.map((group) => group.name)).toContain('ownership')
    expect(workspace.releases?.metadata?.fields?.map((field) => field.name)).toEqual([
      'legalNote',
      'owner',
    ])
  })

  it('warns when two plugins define the same field, and keeps the later one', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const workspace = await getMockWorkspace({
      config: {
        plugins: [
          {name: 'first-plugin', releases: {metadata: {fields: [legalNote]}}},
          {
            name: 'second-plugin',
            releases: {metadata: {fields: [{...legalNote, title: 'Legal sign-off'}]}},
          },
        ],
      },
    })

    expect(fieldNames(workspace)).toEqual([...CORE_FIELD_NAMES, 'legalNote'])
    expect(metadataType(workspace).fields.at(-1)?.type.title).toBe('Legal sign-off')
    expect(warn).toHaveBeenCalledWith(
      '[releases.metadata.fields] Field "legalNote" from plugin "second-plugin" replaces the one from plugin "first-plugin"',
    )
    warn.mockRestore()
  })

  it('drops a configured field that reuses a core field name', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const workspace = await getMockWorkspace({
      config: {
        releases: {
          enabled: true,
          metadata: {fields: [defineField({name: 'title', type: 'number'}), legalNote]},
        },
      },
    })

    expect(fieldNames(workspace)).toEqual([...CORE_FIELD_NAMES, 'legalNote'])
    expect(metadataType(workspace).fields[0]?.type.name).toBe('string')
    expect(warn).toHaveBeenCalledWith(
      '[releases.metadata.fields] Dropped field "title": name "title" is reserved',
    )
    warn.mockRestore()
  })

  it('drops core field names when the metadata type is built from a config directly', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    const definition = releaseMetadataSchema({
      fields: [defineField({name: 'releaseType', type: 'number'}), legalNote],
    })

    expect(definition.fields.map((field) => field.name)).toEqual([...CORE_FIELD_NAMES, 'legalNote'])
    expect(definition.fields.find((field) => field.name === 'releaseType')?.type).toBe('string')
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      '[releases.metadata.fields] Dropped field "releaseType": name "releaseType" is reserved',
    )
    warn.mockRestore()
  })

  it('keeps configured fields of any type in the schema type', async () => {
    const workspace = await getMockWorkspace({
      config: {
        releases: {
          enabled: true,
          metadata: {
            fields: [
              defineField({name: 'cover', type: 'image'}),
              defineField({name: 'related', type: 'reference', to: [{type: 'author'}]}),
              defineField({name: 'tags', type: 'array', of: [{type: 'string'}]}),
            ],
          },
        },
      },
    })

    expect(fieldNames(workspace)).toEqual([...CORE_FIELD_NAMES, 'cover', 'related', 'tags'])
    expect(workspace.schema._validation?.flatMap((group) => group.problems) ?? []).toEqual([])
  })

  describe('reference fields', () => {
    const product = defineField({name: 'product', type: 'reference', to: [{type: 'author'}]})

    async function weakness(field: FieldDefinition) {
      const workspace = await getMockWorkspace({
        config: {releases: {enabled: true, metadata: {fields: [field]}}},
      })
      const type = metadataType(workspace).fields.at(-1)?.type
      const target = isObjectSchemaType(type) && type.name === 'object' ? type.fields[0].type : type
      return isReferenceSchemaType(target) ? target.weak : undefined
    }

    it('are weak in the schema type without changing the configured field', async () => {
      expect(await weakness(product)).toBe(true)
      expect(product).not.toHaveProperty('weak')
    })

    it('are weak inside an object', async () => {
      expect(
        await weakness(defineField({name: 'details', type: 'object', fields: [product]})),
      ).toBe(true)
    })

    it('are weak inside an array', async () => {
      const workspace = await getMockWorkspace({
        config: {
          releases: {
            enabled: true,
            metadata: {
              fields: [
                defineField({
                  name: 'related',
                  type: 'array',
                  of: [{type: 'reference', to: [{type: 'author'}]}],
                }),
              ],
            },
          },
        },
      })
      const arrayType = metadataType(workspace).fields.at(-1)?.type
      const memberType = arrayType && 'of' in arrayType ? arrayType.of[0] : undefined
      expect(isReferenceSchemaType(memberType) ? memberType.weak : undefined).toBe(true)
    })

    it('are weak inside an image field', async () => {
      const workspace = await getMockWorkspace({
        config: {
          releases: {
            enabled: true,
            metadata: {
              fields: [
                defineField({
                  name: 'cover',
                  type: 'image',
                  fields: [product],
                }),
              ],
            },
          },
        },
      })
      const imageType = metadataType(workspace).fields.at(-1)?.type
      const nested = isObjectSchemaType(imageType)
        ? imageType.fields.find((field) => field.name === 'product')?.type
        : undefined
      expect(isReferenceSchemaType(nested) ? nested.weak : undefined).toBe(true)
    })

    it('are weak with a warning when the config sets weak: false', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

      expect(await weakness(defineField({...product, weak: false}))).toBe(true)
      expect(warn).toHaveBeenCalledWith(
        '[releases.metadata.fields] Field "product" is a weak reference: weak: false is not supported in release metadata',
      )
      warn.mockRestore()
    })
  })

  it('leaves both types out when releases are disabled', async () => {
    const workspace = await getMockWorkspace({config: {releases: {enabled: false}}})

    expect(workspace.schema.get(RELEASE_DOCUMENT_TYPE)).toBeUndefined()
    expect(workspace.schema.get(RELEASE_METADATA_TYPE_NAME)).toBeUndefined()
  })

  it('keeps the release document out of templates, document actions and global search', async () => {
    const workspace = await getMockWorkspace()

    const templateTypes = workspace.templates.map((template) => template.schemaType)
    expect(templateTypes).toContain('author')
    expect(templateTypes).not.toContain(RELEASE_DOCUMENT_TYPE)

    const searchTypes = getSearchableOmnisearchTypes(workspace.schema).map((type) => type.name)
    expect(searchTypes).toContain('author')
    expect(searchTypes).not.toContain(RELEASE_DOCUMENT_TYPE)

    const context = {versionType: 'published', releaseId: undefined} as const
    expect(
      workspace.document.actions({...context, schemaType: 'author', documentId: 'someAuthor'}),
    ).not.toHaveLength(0)
    expect(
      workspace.document.actions({
        ...context,
        schemaType: RELEASE_DOCUMENT_TYPE,
        documentId: '_.releases.spring',
      }),
    ).toEqual([])
  })

  it('validates a stored release with the validation of every config', async () => {
    const workspace = await getMockWorkspace({
      config: {
        plugins: [
          {
            name: 'legal-plugin',
            releases: {
              metadata: {
                fields: [legalNote],
                validation: (rule) =>
                  rule.custom((value: {legalNote?: string} | undefined) =>
                    value?.legalNote ? true : 'Add a legal note',
                  ),
              },
            },
          },
        ],
        releases: {
          enabled: true,
          metadata: {
            fields: [owner],
            validation: (rule) =>
              rule.custom((value: {owner?: string} | undefined) =>
                value?.owner ? true : 'Add an owner',
              ),
          },
        },
      },
    })
    const release = {
      _id: '_.releases.spring',
      _type: RELEASE_DOCUMENT_TYPE,
      _createdAt: '2026-01-01T00:00:00Z',
      _updatedAt: '2026-01-01T00:00:00Z',
      _rev: 'rev',
      name: 'spring',
      state: 'active',
    }

    const client = workspace.getClient({apiVersion: '2025-02-19'})
    const invalid = await validateDocument({
      schema: workspace.schema,
      client,
      document: {
        ...release,
        metadata: {_type: RELEASE_METADATA_TYPE_NAME, title: 'Spring', releaseType: 'asap'},
      },
    })
    expect(invalid.markers.map((marker) => marker.message).toSorted()).toEqual([
      'Add a legal note',
      'Add an owner',
    ])

    const valid = await validateDocument({
      schema: workspace.schema,
      client,
      document: {
        ...release,
        metadata: {
          _type: RELEASE_METADATA_TYPE_NAME,
          title: 'Spring',
          releaseType: 'asap',
          legalNote: 'Cleared',
          owner: 'Legal',
        },
      },
    })
    expect(valid.markers).toEqual([])
  })

  it('includes both types, with the configured fields, in the schema typegen reads', async () => {
    const workspace = await getMockWorkspace({
      config: {releases: {enabled: true, metadata: {fields: [legalNote]}}},
    })

    const extracted = extractSchema(workspace.schema)
    expect(extracted.find((type) => type.name === RELEASE_DOCUMENT_TYPE)).toMatchObject({
      type: 'document',
      attributes: {
        metadata: {value: {type: 'inline', name: RELEASE_METADATA_TYPE_NAME}},
      },
    })
    expect(extracted.find((type) => type.name === RELEASE_METADATA_TYPE_NAME)).toMatchObject({
      type: 'type',
      value: {
        type: 'object',
        attributes: {
          _type: {value: {type: 'string', value: RELEASE_METADATA_TYPE_NAME}},
          legalNote: {value: {type: 'string'}},
        },
      },
    })
  })

  it('includes both types, with the core and configured fields, in the schema manifest', async () => {
    const workspace = await getMockWorkspace({
      config: {releases: {enabled: true, metadata: {fields: [legalNote]}}},
    })

    const manifest = extractManifestSchemaTypes(workspace.schema)
    const release = manifest.find((type) => type.name === RELEASE_DOCUMENT_TYPE)
    const metadata = manifest.find((type) => type.name === RELEASE_METADATA_TYPE_NAME)
    expect(release?.type).toBe('document')
    expect(release?.fields?.find((field) => field.name === 'metadata')?.type).toBe(
      RELEASE_METADATA_TYPE_NAME,
    )
    expect(metadata?.fields?.map((field) => field.name)).toEqual([...CORE_FIELD_NAMES, 'legalNote'])
  })
})
