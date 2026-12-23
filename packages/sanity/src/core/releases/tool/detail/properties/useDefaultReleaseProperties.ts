import {
  type CurrentUser,
  isObjectSchemaType,
  type ObjectField,
  type ObjectSchemaType,
  type Path,
} from '@sanity/types'
import {useEffect, useMemo} from 'react'

import {
  type ReleasePropertyComponent,
  type ReleasePropertyDescription,
  type ReleasePropertyProps,
} from '../../../../config/releases/properties'
import {resolveConditionalProperty} from '../../../../form/store/conditional-property/resolveConditionalProperty'
import {useDateTimeFormat} from '../../../../hooks/useDateTimeFormat'
import {useNumberFormat} from '../../../../hooks/useNumberFormat'
import {useSchema} from '../../../../hooks/useSchema'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useCurrentUser} from '../../../../store/user/hooks'
import {releasesLocaleNamespace} from '../../../i18n'
import {formValueFromMetadata} from '../../../metadata/formValueFromMetadata'
import {getCustomMetadataType} from '../../../metadata/getCustomMetadataType'
import {formatMetadataValue, hasMetadataRow, type MetadataFormatters} from './formatMetadataValue'
import {warnOncePerProperty} from './warnOncePerProperty'

function useMetadataFormatters(): MetadataFormatters {
  const {t} = useTranslation(releasesLocaleNamespace)
  return {
    number: useNumberFormat(),
    date: useDateTimeFormat({dateStyle: 'medium', timeZone: 'UTC'}),
    datetime: useDateTimeFormat({dateStyle: 'medium', timeStyle: 'short'}),
    yes: t('dashboard.details.metadata.boolean-true'),
    no: t('dashboard.details.metadata.boolean-false'),
  }
}

function fieldTitle(field: ObjectField): string {
  return field.type.title || field.name
}

interface HiddenFieldContext {
  document: Record<string, unknown>
  parent: unknown
  value: Record<string, unknown>
  path: Path
  currentUser: Omit<CurrentUser, 'role'> | null
}

/** A field is hidden by its own `hidden` or by that of its fieldset, as in the edit form. */
function isHiddenIn(
  owner: ObjectSchemaType,
  field: ObjectField,
  {document, parent, value, path, currentUser}: HiddenFieldContext,
): boolean {
  const inHiddenFieldset = owner.fieldsets?.some(
    (fieldset) =>
      !fieldset.single &&
      fieldset.fields.some(({name}) => name === field.name) &&
      resolveConditionalProperty(fieldset.hidden, {document, parent, value, path, currentUser}),
  )
  return (
    inHiddenFieldset ||
    resolveConditionalProperty(field.type.hidden, {
      document,
      parent: value,
      value: value[field.name],
      path: [...path, field.name],
      currentUser,
    })
  )
}

function createMetadataFieldProperty(
  schemaType: ObjectSchemaType,
  field: ObjectField,
  fieldNames: readonly string[],
): ReleasePropertyComponent {
  function MetadataFieldProperty({
    release,
  }: ReleasePropertyProps): ReleasePropertyDescription | null {
    const formatters = useMetadataFormatters()
    const currentUser = useCurrentUser()
    // The edit form gives `hidden` this flat document too, not the release document.
    const document = formValueFromMetadata(release.metadata, fieldNames)
    const value = document[field.name]
    const hidden = isHiddenIn(schemaType, field, {
      document,
      parent: null,
      value: document,
      path: [],
      currentUser,
    })
    const formatted = hidden
      ? undefined
      : formatMetadataValue({
          type: field.type,
          value,
          formatters,
          isFieldHidden: (nested, parent) =>
            isObjectSchemaType(field.type) &&
            isHiddenIn(field.type, nested, {
              document,
              parent: document,
              value: parent,
              path: [field.name],
              currentUser,
            }),
        })
    const unsupportedReason = formatted?.status === 'unsupported' ? formatted.reason : undefined
    const omittedReason =
      formatted && formatted.status !== 'unsupported' ? formatted.omitted : undefined

    useEffect(() => {
      if (unsupportedReason) {
        warnOncePerProperty(
          MetadataFieldProperty,
          `No row for metadata field "${field.name}": ${unsupportedReason}`,
        )
      }
      if (omittedReason) {
        warnOncePerProperty(
          MetadataFieldProperty,
          `The row for metadata field "${field.name}" is incomplete: ${omittedReason}`,
        )
      }
    }, [omittedReason, unsupportedReason])

    if (formatted === undefined || formatted.status === 'unsupported') return null

    const label = fieldTitle(field)
    if (formatted.status === 'empty') return {label, value: ''}
    return formatted.href
      ? {label, value: formatted.text, href: formatted.href}
      : {label, value: formatted.text}
  }

  return Object.assign(MetadataFieldProperty, {field: field.name})
}

export interface DefaultReleaseProperties {
  properties: ReleasePropertyComponent[]
  fieldTitles: ReadonlyMap<string, string>
}

const NO_PROPERTIES: DefaultReleaseProperties = {properties: [], fieldTitles: new Map()}

/**
 * Studio's default rows: one per field in `releases.metadata`, in field order. An object whose
 * fields are all objects gets none. The components are created once per schema, since
 * `ReleaseMetadataProperties` keys each row by its component.
 */
export function useDefaultReleaseProperties(): DefaultReleaseProperties {
  const schema = useSchema()

  return useMemo(() => {
    const customType = getCustomMetadataType(schema)
    if (!customType) return NO_PROPERTIES
    const {schemaType, customFields: fields} = customType
    const fieldNames = fields.map((field) => field.name)
    const rowFields = fields.filter((field) => hasMetadataRow(field.type))
    return {
      properties: rowFields.map((field) =>
        createMetadataFieldProperty(schemaType, field, fieldNames),
      ),
      fieldTitles: new Map(rowFields.map((field) => [field.name, fieldTitle(field)])),
    }
  }, [schema])
}
