import {type CapabilityInputValues} from '../types'

/** @internal */
export type FieldKindName = keyof CapabilityInputValues

/** @internal */
export interface FieldKind {
  schema: Record<string, unknown>
  /** Completes the sentence "Must be …". */
  label: string
  isValid: (value: unknown) => boolean
}

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/
const DATETIME =
  /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/

const isString = (value: unknown): value is string => typeof value === 'string'

/** `new Date` turns 31 February into 3 March, so the parts are compared with the result. */
const isCalendarDate = (value: string): boolean => {
  if (!DATE.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

const isDatetime = (value: string): boolean => {
  const day = DATETIME.exec(value)?.[1]
  return day !== undefined && isCalendarDate(day)
}

/**
 * The supported field types. `format` is only set where `isValid` enforces at least that format. It
 * also rejects leap seconds and a lower-case `t` or `z`, which `date-time` allows.
 * Studio's `url` rule accepts more than JSON Schema's `uri`, so it is described in words instead.
 *
 * @internal
 */
export const FIELD_KINDS: Record<FieldKindName, FieldKind> = {
  string: {schema: {type: 'string'}, label: 'a string', isValid: isString},
  text: {schema: {type: 'string'}, label: 'a string', isValid: isString},
  url: {schema: {type: 'string'}, label: 'a URL string', isValid: isString},
  number: {schema: {type: 'number'}, label: 'a number', isValid: Number.isFinite},
  boolean: {
    schema: {type: 'boolean'},
    label: 'true or false',
    isValid: (value) => typeof value === 'boolean',
  },
  date: {
    schema: {type: 'string', format: 'date'},
    label: 'an existing date written as YYYY-MM-DD, such as "2026-03-31"',
    isValid: (value) => isString(value) && isCalendarDate(value),
  },
  datetime: {
    schema: {type: 'string', format: 'date-time'},
    label: 'an existing date and time with a time zone, such as "2026-03-31T09:30:00Z"',
    isValid: (value) => isString(value) && isDatetime(value),
  },
}

/** @internal */
export const isFieldKindName = (name: string): name is FieldKindName =>
  Object.hasOwn(FIELD_KINDS, name)
