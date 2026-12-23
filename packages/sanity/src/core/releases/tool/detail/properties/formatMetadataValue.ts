import {isObjectSchemaType, type ObjectField, type SchemaType} from '@sanity/types'

import {getTypeChain} from '../../../../form/studio/inputResolver/helpers'
import {getPrintableType} from '../../../../util/getPrintableType'
import {isRecord} from '../../../../util/isRecord'

type MetadataKind =
  | 'string'
  | 'text'
  | 'number'
  | 'boolean'
  | 'date'
  | 'datetime'
  | 'url'
  | 'object'

const METADATA_KINDS: ReadonlySet<string> = new Set<MetadataKind>([
  'string',
  'text',
  'number',
  'boolean',
  'date',
  'datetime',
  'url',
  'object',
])

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

const OBJECT_FIELD_SEPARATOR = ' · '

export interface MetadataFormatters {
  number: Intl.NumberFormat
  date: Intl.DateTimeFormat
  datetime: Intl.DateTimeFormat
  yes: string
  no: string
}

/** `omitted` says why a nested field is left out of the text. */
export type FormattedMetadataValue =
  | {status: 'empty'; omitted?: string}
  | {status: 'value'; text: string; href?: string; omitted?: string}
  | {status: 'unsupported'; reason: string}

interface FormatMetadataValueOptions {
  type: SchemaType
  value: unknown
  formatters: MetadataFormatters
  isFieldHidden: (field: ObjectField, parent: Record<string, unknown>) => boolean
}

const EMPTY: FormattedMetadataValue = {status: 'empty'}

function isMetadataKind(name: string): name is MetadataKind {
  return METADATA_KINDS.has(name)
}

function metadataKind(type: SchemaType): MetadataKind | undefined {
  return getTypeChain(type, new Set())
    .map((chainType) => chainType.name)
    .find(isMetadataKind)
}

function isRowField(field: ObjectField): boolean {
  return metadataKind(field.type) !== 'object'
}

export function hasMetadataRow(type: SchemaType): boolean {
  return (
    metadataKind(type) !== 'object' || (isObjectSchemaType(type) && type.fields.some(isRowField))
  )
}

function isEmptyValue(value: unknown): boolean {
  return value === undefined || value === null || value === ''
}

function mismatch(kind: MetadataKind, value: unknown): FormattedMetadataValue {
  return {
    status: 'unsupported',
    reason: `expected a ${kind} value, but received ${getPrintableType(value)}`,
  }
}

function singleLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function optionTitle(type: SchemaType, value: string): string {
  const list: unknown = isRecord(type.options) ? type.options.list : undefined
  const option = Array.isArray(list)
    ? list.find((entry) => (isRecord(entry) ? entry.value === value : entry === value))
    : undefined
  return isRecord(option) && typeof option.title === 'string' ? option.title : value
}

function formatDate(value: string, formatters: MetadataFormatters): FormattedMetadataValue {
  const match = DATE_PATTERN.exec(value)
  if (match) {
    const [, year, month, day] = match
    return {
      status: 'value',
      text: formatters.date.format(Date.UTC(Number(year), Number(month) - 1, Number(day))),
    }
  }
  return {status: 'unsupported', reason: `"${value}" is not a YYYY-MM-DD date`}
}

function formatDatetime(value: string, formatters: MetadataFormatters): FormattedMetadataValue {
  const time = Date.parse(value)
  return Number.isNaN(time)
    ? {status: 'unsupported', reason: `"${value}" is not a date and time`}
    : {status: 'value', text: formatters.datetime.format(time)}
}

function formatScalar(
  kind: Exclude<MetadataKind, 'object'>,
  type: SchemaType,
  value: unknown,
  formatters: MetadataFormatters,
): FormattedMetadataValue {
  if (kind === 'number') {
    return typeof value === 'number' && Number.isFinite(value)
      ? {status: 'value', text: formatters.number.format(value)}
      : mismatch(kind, value)
  }
  if (kind === 'boolean') {
    return typeof value === 'boolean'
      ? {status: 'value', text: value ? formatters.yes : formatters.no}
      : mismatch(kind, value)
  }
  if (typeof value !== 'string') return mismatch(kind, value)
  if (kind === 'date') return formatDate(value, formatters)
  if (kind === 'datetime') return formatDatetime(value, formatters)
  if (kind === 'url') return {status: 'value', text: value, href: value}
  return {status: 'value', text: singleLine(optionTitle(type, value))}
}

function formatObject(
  type: SchemaType,
  value: unknown,
  options: FormatMetadataValueOptions,
): FormattedMetadataValue {
  if (!isObjectSchemaType(type) || !isRecord(value)) return mismatch('object', value)

  const parts = type.fields
    .filter((field) => isRowField(field) && !options.isFieldHidden(field, value))
    .map((field) => ({
      field,
      formatted: formatMetadataValue({...options, type: field.type, value: value[field.name]}),
    }))

  const reasons = parts.flatMap(({field, formatted}) =>
    formatted.status === 'unsupported' ? [`field "${field.name}": ${formatted.reason}`] : [],
  )
  const omitted = reasons.length > 0 ? reasons.join('; ') : undefined
  if (omitted && reasons.length === parts.length) return {status: 'unsupported', reason: omitted}

  const entries = parts.flatMap(({field, formatted}) =>
    formatted.status === 'value' ? [`${field.type.title || field.name}: ${formatted.text}`] : [],
  )
  return entries.length > 0
    ? {status: 'value', text: entries.join(OBJECT_FIELD_SEPARATOR), omitted}
    : {status: 'empty', omitted}
}

/**
 * Formats a stored metadata value as one line. Content Lake does not check a value against its
 * schema type, so a value of another shape is unsupported.
 */
export function formatMetadataValue(options: FormatMetadataValueOptions): FormattedMetadataValue {
  const {type, value, formatters} = options
  const kind = metadataKind(type)

  if (kind === undefined) {
    return {status: 'unsupported', reason: `type "${type.name}" cannot be shown on one line`}
  }
  if (isEmptyValue(value)) return EMPTY
  if (kind === 'object') return formatObject(type, value, options)
  return formatScalar(kind, type, value, formatters)
}
