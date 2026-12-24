import {
  type ConditionalPropertyCallbackContext,
  defineField,
  type FieldDefinition,
  type ObjectDefinition,
  type SchemaValidationValue,
} from '@sanity/types'

import {warnMetadataConfig, withCoreMetadataFields} from '../../config/metadataConfig'
import {type ReleaseMetadataConfig} from '../../config/types'
import {isRecord} from '../../util/isRecord'

/** @internal */
export const RELEASE_METADATA_TYPE_NAME = 'sanity.releaseMetadata'

/**
 * The fields the release create and edit actions, and the releases tool, read. They come first
 * in `sanity.releaseMetadata`, and a configured field can't replace them.
 *
 */
const RELEASE_METADATA_CORE_FIELDS: FieldDefinition[] = [
  defineField({
    name: 'title',
    title: 'Title',
    type: 'string',
  }),
  defineField({
    name: 'description',
    title: 'Description',
    type: 'text',
  }),
  defineField({
    name: 'releaseType',
    title: 'Release type',
    type: 'string',
    initialValue: 'undecided',
    options: {
      list: [
        {title: 'ASAP', value: 'asap'},
        {title: 'At time', value: 'scheduled'},
        {title: 'Undecided', value: 'undecided'},
      ],
    },
    validation: (rule) => rule.required(),
  }),
  defineField({
    name: 'intendedPublishAt',
    title: 'Intended publish date',
    type: 'datetime',
    hidden: ({parent}: ConditionalPropertyCallbackContext) =>
      !isRecord(parent) || parent.releaseType !== 'scheduled',
  }),
  defineField({
    name: 'cardinality',
    title: 'Cardinality',
    type: 'string',
    hidden: true,
    options: {
      list: [
        {title: 'Many documents', value: 'many'},
        {title: 'One document', value: 'one'},
      ],
    },
  }),
]

/**
 * Metadata keys a configured field must not write: the create and edit actions replace the
 * whole metadata object, and these keys already have their own controls.
 *
 * @internal
 */
export const RESERVED_RELEASE_METADATA_NAMES: ReadonlySet<string> = new Set(
  RELEASE_METADATA_CORE_FIELDS.map((field) => field.name),
)

/**
 * The `sanity.releaseMetadata` definition. Its `validation` takes anything a field's validation
 * does, like a list with the rules of several configs.
 *
 * @internal
 */
export interface ReleaseMetadataDefinition extends Omit<ObjectDefinition, 'name' | 'validation'> {
  name: typeof RELEASE_METADATA_TYPE_NAME
  validation?: SchemaValidationValue
}

function isFieldDefinition(value: unknown): value is FieldDefinition {
  return isRecord(value) && typeof value.name === 'string' && typeof value.type === 'string'
}

function withWeakMember(member: unknown, path: string): unknown {
  if (!isRecord(member) || typeof member.type !== 'string') return member

  if (member.type === 'reference') {
    if (member.weak === false) {
      warnMetadataConfig(
        'releases.metadata',
        'fields',
        `Field "${path}" is a weak reference: weak: false is not supported in release metadata`,
      )
    }
    return {...member, weak: true}
  }

  let next: Record<string, unknown> = member
  if (Array.isArray(member.fields)) {
    next = {
      ...next,
      fields: member.fields.map((nested: unknown) =>
        isFieldDefinition(nested) ? withWeakReferences(nested, `${path}.${nested.name}`) : nested,
      ),
    }
  }
  if (Array.isArray(member.of)) {
    next = {
      ...next,
      of: member.of.map((item: unknown) => withWeakMember(item, path)),
    }
  }
  if (isRecord(member.marks) && Array.isArray(member.marks.annotations)) {
    next = {
      ...next,
      marks: {
        ...member.marks,
        annotations: member.marks.annotations.map((annotation: unknown) =>
          withWeakMember(annotation, path),
        ),
      },
    }
  }

  return next
}

/**
 * A release bundles documents and isn't content itself, so a reference in its metadata must not
 * stop the document it points at from being deleted. `weak` has no effect on a field with a named
 * reference type, so those are left as they are and the release dialog leaves them out.
 */
function withWeakReferences(field: FieldDefinition, path: string = field.name): FieldDefinition {
  const next = withWeakMember(field, path)
  return isFieldDefinition(next) ? next : field
}

/**
 * The `sanity.releaseMetadata` object type: the core fields, followed by the fields, fieldsets,
 * groups and validation the workspace configures in `releases.metadata`. A configured field named
 * like a core field is dropped with a warning. References are weak.
 *
 * @internal
 */
export function releaseMetadataSchema(
  config: ReleaseMetadataConfig = {},
): ReleaseMetadataDefinition {
  const {fields = [], ...rest} = config
  return {
    ...rest,
    name: RELEASE_METADATA_TYPE_NAME,
    title: 'Release metadata',
    type: 'object',
    fields: withCoreMetadataFields(
      'releases.metadata',
      RELEASE_METADATA_CORE_FIELDS,
      fields.map((field) => withWeakReferences(field)),
    ),
  }
}
