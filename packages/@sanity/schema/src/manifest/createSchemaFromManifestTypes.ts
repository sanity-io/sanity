import {
  type CustomValidator,
  type MediaValidator,
  type Rule as IRule,
  type RuleTypeConstraint,
  type UriValidationOptions,
} from '@sanity/types'
import {dequal as isEqual} from 'dequal/lite'

import {Schema} from '../legacy/Schema'
import {builtinTypes} from '../sanity/builtinTypes'
import {groupProblems} from '../sanity/groupProblems'
import {type SchemaValidationResult} from '../sanity/typedefs'
import {validateSchema} from '../sanity/validateSchema'
import {ValidationError} from '../sanity/validation/ValidationError'
import {isObject} from '../utils/isObject'

const builtinSchema = Schema.compile({
  name: 'studio',
  types: builtinTypes,
})

const unavailableValidator: CustomValidator & MediaValidator = () => {
  throw new Error(
    'This validator is unavailable because it was reconstructed from a serialized schema manifest',
  )
}

export interface CreateSchemaFromManifestTypesOptions {
  /**
   * Clone manifest types before converting serialized validation rules.
   *
   * Set this to `false` only when the caller owns the input and accepts that it will be mutated.
   * Defaults to `true`.
   */
  cloneTypes?: boolean
  /**
   * Validate manifest types before compiling them.
   *
   * Set this to `false` only for manifests that have already passed schema validation.
   * Defaults to `true`.
   */
  validate?: boolean
}

export function createSchemaFromManifestTypes(
  schemaDef: {name: string; types: unknown[]},
  options: CreateSchemaFromManifestTypesOptions = {},
) {
  if (options.validate !== false) {
    const validated = validateSchema(schemaDef.types, {parentTypes: builtinTypes}).getTypes()
    const validation = groupProblems(validated)
    const problems = validation.filter((group) =>
      group.problems.some((problem: SchemaValidationResult) => problem.severity === 'error'),
    )

    if (problems.length > 0) {
      throw new ValidationError(problems)
    }
  }

  return Schema.compile({
    name: schemaDef.name,
    types: schemaDef.types
      .map((type) => coerceType(type, options.cloneTypes !== false))
      .filter(Boolean),
    parent: builtinSchema,
  })
}

// coerceType attempts to coerce a json schema into a Sanity schema type. This mainly involves
// converting a json normalized rule into an actual '@sanity/schema' Rule.
function coerceType(obj: unknown, clone: boolean) {
  if (!isObject(obj)) return undefined
  const typ = clone ? structuredClone(obj) : obj
  traverse(typ)
  return typ
}

function traverse(obj: unknown) {
  if (!isObject(obj)) {
    return
  }

  if (Array.isArray(obj)) {
    obj.forEach(traverse)
    return
  }

  for (const v of Object.values(obj)) {
    traverse(v)
  }

  coerceValidation(obj)
}

// Convert a json rule into a '@sanity/schema' Rule.
function coerceValidation(val: unknown) {
  if (!isObject(val) || !('validation' in val)) return

  val.validation = validationFromManifest(val.validation)
}

/**
 * A rule builder rebuilt from one serialized validation group.
 *
 * @internal
 */
export type ManifestRuleBuilder = (rule: IRule) => IRule | undefined

/**
 * Converts the serialized `validation` value of a manifest type or field (one
 * `ManifestValidationGroup` or an array of them) into rule builders that can be
 * set as a schema definition's `validation`.
 *
 * Serialization strips `custom` and `media` validator functions. Those rules are
 * rebuilt with a validator that throws when run, so a consumer can see that the
 * rule exists without being able to evaluate it.
 *
 * @internal
 */
export function validationFromManifest(validation: unknown): ManifestRuleBuilder[] {
  const groups = Array.isArray(validation) ? validation : [validation]

  return groups.flatMap((group): ManifestRuleBuilder[] => {
    if (!isObject(group)) return []

    return [
      (baseRule: IRule) => {
        let rule = baseRule
        const level = 'level' in group ? group.level : undefined
        const rules = 'rules' in group ? group.rules : undefined
        const message = 'message' in group ? group.message : undefined

        if (!rules || !Array.isArray(rules)) return undefined

        // Apply level if specified
        if (isValidLevel(level) && (message === undefined || typeof message === 'string')) {
          rule = rule[level](message)
        }

        // Apply each rule in the group
        for (const ruleSpec of rules) {
          const next = applyRuleSpec(rule, ruleSpec)
          if (!addsDuplicateSpec(rule, next)) rule = next
        }

        return rule
      },
    ]
  })
}

// Rules implied by the type, such as `valid` from `options.list`, are already on the base rule
// and are serialized into the manifest as well. Adding them again reports each violation twice.
function addsDuplicateSpec(rule: IRule, next: IRule): boolean {
  // oxlint-disable-next-line no-deprecated -- rule specs are only exposed as internals
  const existing = rule._rules
  // oxlint-disable-next-line no-deprecated -- rule specs are only exposed as internals
  const added = next._rules
  if (added.length !== existing.length + 1) return false

  const spec = added[added.length - 1]
  return existing.some((candidate) => isEqual(candidate, spec))
}

// The `all` and `either` validators call `validate()` on their children, so the children have to be
// rule instances. Deriving them from the parent keeps its rule class and type definition.
function coerceConstraintRule(val: unknown, parentRule: IRule): any {
  if (!isObject(val)) return undefined

  if (Array.isArray(val)) {
    return val.map((child) => coerceConstraintRule(child, parentRule)).filter(Boolean)
  }

  let rule: any = parentRule.clone().reset()

  const rules = '_rules' in val ? val._rules : undefined
  const level = '_level' in val ? val._level : undefined
  const message = '_message' in val ? val._message : undefined
  const fieldRules =
    '_fieldRules' in val && isObject(val._fieldRules) && !Array.isArray(val._fieldRules)
      ? val._fieldRules
      : undefined

  // `fields()` keeps its checks on `_fieldRules` and may leave `_rules` with only a type spec.
  // Dropping the child there would skip those checks; applying the type spec alone would accept
  // the value and let `either()` succeed.
  if ((!rules || !Array.isArray(rules)) && !fieldRules) return undefined

  // Apply level if specified
  if (typeof level === 'string') {
    rule = rule[level](message)
  }

  // Serialization can strip the value of a rule nested in a group. `applyRuleSpec` returns the same
  // rule when it has nothing to apply, which would silently accept what the original rejects, so
  // keep track that the rule existed, like for a stripped `custom` rule.
  if (Array.isArray(rules)) {
    for (const ruleSpec of rules) {
      const next = isEmptyGroup(ruleSpec) ? rule : applyRuleSpec(rule, ruleSpec)
      rule = next === rule ? rule.custom(unavailableValidator) : next
    }
  }

  if (fieldRules) {
    const restored: Record<string, ManifestRuleBuilder[]> = {}
    for (const [fieldName, validation] of Object.entries(fieldRules)) {
      const builders = validationFromManifest(validation)
      if (builders.length > 0) restored[fieldName] = builders
    }
    if (Object.keys(restored).length > 0) rule._fieldRules = restored
  }

  return rule
}

function isEmptyGroup(ruleSpec: unknown): boolean {
  if (!isObject(ruleSpec) || !('flag' in ruleSpec)) return false
  if (ruleSpec.flag !== 'all' && ruleSpec.flag !== 'either') return false

  const children = 'constraint' in ruleSpec ? ruleSpec.constraint : undefined
  return !Array.isArray(children) || children.length === 0
}

function applyRuleSpec(rule: IRule, ruleSpec: unknown): IRule {
  if (!ruleSpec || typeof ruleSpec !== 'object') {
    return rule
  }

  const flag = 'flag' in ruleSpec ? ruleSpec.flag : undefined
  const constraint = 'constraint' in ruleSpec ? ruleSpec.constraint : undefined

  switch (flag) {
    case 'presence':
      if (constraint === 'required') {
        return rule.required()
      } else if (constraint === 'optional') {
        return rule.optional()
      }
      break

    case 'type':
      if (typeof constraint === 'string') {
        return rule.type(constraint as RuleTypeConstraint)
      }
      break

    case 'min':
      if (typeof constraint === 'number' || typeof constraint === 'string') {
        return rule.min(constraint)
      }
      break

    case 'max':
      if (typeof constraint === 'number' || typeof constraint === 'string') {
        return rule.max(constraint)
      }
      break

    case 'length':
      if (typeof constraint === 'number') {
        return rule.length(constraint)
      }
      break

    case 'integer':
      return rule.integer()

    case 'email':
      return rule.email()

    case 'unique':
      return rule.unique()

    case 'reference':
      return rule.reference()

    case 'precision':
      if (typeof constraint === 'number') {
        return rule.precision(constraint)
      }
      break

    case 'positive':
      return rule.positive()

    case 'negative':
      return rule.negative()

    case 'greaterThan':
      if (typeof constraint === 'number') {
        return rule.greaterThan(constraint)
      }
      break

    case 'lessThan':
      if (typeof constraint === 'number') {
        return rule.lessThan(constraint)
      }
      break

    case 'stringCasing':
      if (constraint === 'uppercase') {
        return rule.uppercase()
      } else if (constraint === 'lowercase') {
        return rule.lowercase()
      }
      break

    case 'valid':
      if (Array.isArray(constraint)) {
        return rule.valid(constraint)
      }
      break

    case 'regex':
      if (
        isObject(constraint) &&
        'pattern' in constraint &&
        (typeof constraint.pattern === 'string' || constraint.pattern instanceof RegExp)
      ) {
        const options: any = {}
        if ('name' in constraint && typeof constraint.name === 'string') {
          options.name = constraint.name
        }
        if ('invert' in constraint) {
          options.invert = constraint.invert
        }
        const pattern =
          typeof constraint.pattern === 'string'
            ? stringToRegExp(constraint.pattern)
            : constraint.pattern
        return rule.regex(pattern, options)
      }
      break

    case 'uri':
      if (isObject(constraint) && 'options' in constraint && isObject(constraint.options)) {
        const uriOptions = {...(constraint.options as Record<string, unknown>)}
        // Scheme values are stored as RegExp.toString() strings (e.g., "/^http$/") during
        // manifest serialization, or as {type: 'regex', pattern} objects in the descriptor
        // format. Convert both back to RegExp so rule.uri() doesn't double-wrap them.
        if ('scheme' in uriOptions && Array.isArray(uriOptions.scheme)) {
          uriOptions.scheme = uriOptions.scheme.map((s: unknown) => {
            // Manifest serialization stores RegExp as "/pattern/flags" strings via
            // RegExp.toString(). Only convert those back to RegExp. Plain strings
            // (e.g. "https" from the descriptor format) are passed through so that
            // rule.uri() can anchor them correctly.
            if (typeof s === 'string') {
              if (/^\/(.*)\/([gimuy]*)$/.test(s)) return stringToRegExp(s)
              return s
            }
            if (isRegexPattern(s)) return regexPatternToRegExp(s)
            return s
          })
        }
        return rule.uri(uriOptions as UriValidationOptions)
      }
      break

    case 'assetRequired':
      return rule.assetRequired()

    case 'all':
      return rule.all(coerceConstraintRule(constraint, rule))

    case 'either':
      return rule.either(coerceConstraintRule(constraint, rule))

    case 'custom':
      // When the manifest schema types are serialized, the custom function will be stripped. We add it back here to keep track that
      // a rule did exist at one point.
      if (constraint === undefined) return rule.custom(unavailableValidator)
      if (typeof constraint === 'function') return rule.custom(constraint as CustomValidator)
      break

    case 'media':
      // When the manifest schema types are serialized, the custom function will be stripped. We add it back here to keep track that
      // a rule did exist at one point.
      if (constraint === undefined) return rule.media(unavailableValidator)
      if (typeof constraint === 'function') return rule.media(constraint as MediaValidator)
      break

    default:
      break
  }

  return rule
}

const isValidLevel = (level: unknown): level is 'error' | 'warning' | 'info' => {
  return !!level && typeof level === 'string' && ['error', 'warning', 'info'].includes(level)
}

function stringToRegExp(str: string): RegExp {
  // RegExp.toString() returns "/pattern/flags"
  const match = str.match(/^\/(.*)\/([gimuy]*)$/)
  if (match) {
    return new RegExp(match[1], match[2])
  }
  // Fallback if the format doesn't match
  return new RegExp(str)
}

function isRegexPattern(val: unknown): val is {type: 'regex'; pattern: string} {
  return (
    typeof val === 'object' &&
    val !== null &&
    'type' in val &&
    (val as {type: unknown}).type === 'regex' &&
    'pattern' in val &&
    typeof (val as {pattern: unknown}).pattern === 'string'
  )
}

function regexPatternToRegExp(val: {type: 'regex'; pattern: string}): RegExp {
  // Inline modifiers like (?i) are used to encode flags in a portable way.
  // Extract them to reconstruct the RegExp with proper flags.
  const match = val.pattern.match(/^\(\?([a-z]+)\)(.*)$/)
  if (match) {
    return new RegExp(match[2], match[1])
  }
  return new RegExp(val.pattern)
}
