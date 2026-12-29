import {type FieldReference, type Rule, type RuleSpec} from '@sanity/types'

import {type FieldKindName} from './fieldKinds'

/** @internal */
export interface InputConstraint {
  flag: RuleSpec['flag']
  /** Only rules of level `error` stop a call. Warnings and hints are recommendations. */
  isEnforced: boolean
  /** A fragment that fits after "Rules:", "Recommended:" and "Expected:". */
  text: string
  /** Left out when JSON Schema cannot express exactly what the rule checks. */
  keywords?: Record<string, unknown>
}

type ConstraintDescription = Pick<InputConstraint, 'text' | 'keywords'>
type Limit = number | string | FieldReference

const STRING_KINDS: ReadonlySet<FieldKindName> = new Set(['string', 'text', 'url'])
const LITERAL_SCHEME = /^\^([a-z][a-z0-9+.\\-]*)\$$/i

const isPrimitive = (value: unknown): value is string | number | boolean =>
  ['string', 'number', 'boolean'].includes(typeof value)

const describeLimit = (limit: Limit): string => {
  if (typeof limit !== 'object') return `${limit}`
  const path = Array.isArray(limit.path) ? limit.path.join('.') : limit.path
  return `the value of "${path}"`
}

const describeCount = (prefix: string, limit: Limit, unit: string): string =>
  `${prefix} ${describeLimit(limit)} ${unit}${limit === 1 ? '' : 's'}`

const isLength = (limit: Limit): limit is number => Number.isInteger(limit) && Number(limit) >= 0

const describeLength = (
  prefix: string,
  limit: Limit,
  keywords: string[],
): ConstraintDescription => ({
  text: describeCount(prefix, limit, 'character'),
  keywords: isLength(limit)
    ? Object.fromEntries(keywords.map((keyword) => [keyword, limit]))
    : undefined,
})

const describeNumber = (prefix: string, limit: Limit, keyword: string): ConstraintDescription => ({
  text: `${prefix} ${describeLimit(limit)}`,
  keywords: Number.isFinite(limit) ? {[keyword]: limit} : undefined,
})

const describeMinimum = (kind: FieldKindName, limit: Limit): ConstraintDescription => {
  if (kind === 'number') return describeNumber('at least', limit, 'minimum')
  if (STRING_KINDS.has(kind)) {
    return describeLength('at least', limit, ['minLength'])
  }
  return {text: `at or after ${describeLimit(limit)}`}
}

const describeMaximum = (kind: FieldKindName, limit: Limit): ConstraintDescription => {
  if (kind === 'number') return describeNumber('at most', limit, 'maximum')
  if (STRING_KINDS.has(kind)) {
    return describeLength('at most', limit, ['maxLength'])
  }
  return {text: `at or before ${describeLimit(limit)}`}
}

const describeAllowedValues = (values: unknown[]): ConstraintDescription => {
  const allowed = [...new Set(values.filter(isPrimitive))]
  if (allowed.length === 0) return {text: 'no value, because the list of options is empty'}
  return {
    text: `one of ${allowed.map((value) => JSON.stringify(value)).join(', ')}`,
    keywords: {enum: allowed},
  }
}

/** JSON Schema patterns have no flags, and validators commonly compile them in unicode mode. */
const isPortablePattern = ({flags, source}: RegExp): boolean => {
  if (/[^dgu]/.test(flags)) return false
  try {
    return Boolean(new RegExp(source, 'u'))
  } catch {
    return false
  }
}

const describePattern = ({
  pattern,
  invert,
}: Extract<RuleSpec, {flag: 'regex'}>['constraint']): ConstraintDescription => {
  const keywords = {pattern: pattern.source}
  return {
    text: `${invert ? 'not matching' : 'matching'} ${pattern}`,
    keywords: isPortablePattern(pattern) ? (invert ? {not: keywords} : keywords) : undefined,
  }
}

const describeScheme = (scheme: RegExp): string =>
  LITERAL_SCHEME.exec(scheme.source)?.[1].replaceAll('\\', '') ?? `matching ${scheme}`

const describeUrl = ({
  options: {scheme, allowRelative, relativeOnly, allowCredentials},
}: Extract<RuleSpec, {flag: 'uri'}>['constraint']): ConstraintDescription => {
  const credentials = allowCredentials ? '' : ', without a username or password'
  if (relativeOnly) return {text: `a relative URL${credentials}`}
  const kind = allowRelative ? 'an absolute or relative URL' : 'an absolute URL'
  return {text: `${kind} with scheme ${scheme.map(describeScheme).join(' or ')}${credentials}`}
}

const describeSpec = (kind: FieldKindName, spec: RuleSpec): ConstraintDescription | null => {
  switch (spec.flag) {
    case 'type':
      return null
    case 'presence':
      if (spec.constraint === 'optional') return null
      // Studio treats an empty string as missing.
      return {text: 'provided', keywords: STRING_KINDS.has(kind) ? {minLength: 1} : {}}
    case 'min':
      return describeMinimum(kind, spec.constraint)
    case 'max':
      return describeMaximum(kind, spec.constraint)
    case 'length':
      return describeLength('exactly', spec.constraint, ['minLength', 'maxLength'])
    case 'greaterThan':
      return describeNumber('greater than', spec.constraint, 'exclusiveMinimum')
    case 'lessThan':
      return describeNumber('less than', spec.constraint, 'exclusiveMaximum')
    case 'integer':
      return {text: 'a whole number', keywords: {type: 'integer'}}
    case 'precision':
      // `multipleOf` fails on ordinary decimals because of floating point rounding.
      return {text: describeCount('at most', spec.constraint, 'decimal place')}
    case 'valid':
      return describeAllowedValues(spec.constraint)
    case 'regex':
      return describePattern(spec.constraint)
    case 'uri':
      return describeUrl(spec.constraint)
    case 'email':
      return {text: 'an email address'}
    case 'stringCasing':
      return {text: `all ${spec.constraint}`}
    case 'custom':
      return {text: 'accepted by a custom rule'}
    default:
      return {text: `accepted by the "${spec.flag}" rule`}
  }
}

/**
 * Lists what a field's compiled rules check, without repeating a constraint that several rules
 * share. The options of a list are part of every rule.
 *
 * @internal
 */
export const readConstraints = (kind: FieldKindName, rules: readonly Rule[]): InputConstraint[] => {
  const constraints = rules.flatMap((rule) => {
    // oxlint-disable-next-line typescript/no-deprecated -- the only way to read what a rule checks
    const {_level: level, _rules: specs} = rule
    const isEnforced = (level ?? 'error') === 'error'
    return specs.flatMap((spec): InputConstraint[] => {
      const description = describeSpec(kind, spec)
      return description ? [{flag: spec.flag, isEnforced, ...description}] : []
    })
  })
  const byText = new Map<string, InputConstraint>()
  for (const constraint of constraints) {
    const existing = byText.get(constraint.text)
    if (!existing || (constraint.isEnforced && !existing.isEnforced)) {
      byText.set(constraint.text, constraint)
    }
  }
  return [...byText.values()]
}
