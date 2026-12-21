import {
  type Rule,
  type RuleDef,
  type SchemaValidationValue,
  type SlugIsUniqueValidator,
  type ValidationContext,
} from '@sanity/types'

/**
 * Runtime brand identifying a strict-boundary validation module created with
 * {@link defineValidationModule}. Uses `Symbol.for` so modules remain recognizable
 * across bundled realms.
 */
export const VALIDATION_MODULE_BRAND = Symbol.for('sanity.validation.module.v1')

/**
 * Contextual rule-builder callback accepted by strict validation modules.
 */
export type ValidationRuleCallback = (
  rule: Rule,
  context?: ValidationContext,
) => Rule | Rule[] | false | undefined

/**
 * Validation entry for a slug field that combines a field-level validation rule
 * with a custom uniqueness checker (`options.isUnique`).
 */
export interface SlugFieldValidationEntry {
  validation?: ValidationRuleCallback | readonly ValidationRuleCallback[]
  isUnique?: SlugIsUniqueValidator
}

/**
 * Allowed value for a path entry inside {@link ValidationModuleDefinition.fields}.
 */
export type ValidationEntry =
  | ValidationRuleCallback
  | readonly ValidationRuleCallback[]
  | SlugFieldValidationEntry

/**
 * Path-keyed validation definitions for a schema type's fields, nested objects,
 * array members (`items[hero].cta.url`), and Portable Text blocks (`body[block]@link.href`).
 */
export type ValidationFieldsMap = Record<string, ValidationEntry>

/**
 * Authoring input to {@link defineValidationModule}.
 */
export interface ValidationModuleDefinition<
  TType extends string = string,
  TFields extends ValidationFieldsMap = ValidationFieldsMap,
> {
  /** Schema type name (`name` passed to `defineType({name, ...})`) */
  type: TType
  /** Type-level validation rule attached to the document/object/array definition itself */
  validation?: ValidationRuleCallback | readonly ValidationRuleCallback[]
  /** Path-keyed rules for nested fields, array members, and Portable Text marks/inline objects */
  fields?: TFields
}

/**
 * Keys in `TFields` whose entry carries an `isUnique` slug validator.
 */
export type SlugEntryKeys<TFields extends ValidationFieldsMap> = {
  [K in keyof TFields & string]: TFields[K] extends {isUnique: SlugIsUniqueValidator} ? K : never
}[keyof TFields & string]

/**
 * Universal validation builder type assignable to any Sanity schema definition's
 * `validation` property (`DocumentRule`, `ObjectRule`, `StringRule`, `NumberRule`, `SlugRule`, etc.)
 * without requiring `any`.
 */
export type AnySchemaValidationBuilder = <TRule extends RuleDef<TRule, TValue>, TValue = unknown>(
  rule: TRule,
  context?: ValidationContext,
) => TRule | TRule[]

/**
 * A UI-free validation module that both Studio schemas and headless Rolldown
 * validation bundles import directly.
 */
export interface ValidationModule<
  TType extends string = string,
  TFields extends ValidationFieldsMap = ValidationFieldsMap,
> {
  readonly [VALIDATION_MODULE_BRAND]: true
  readonly type: TType
  readonly validation: SchemaValidationValue | undefined
  readonly fields: TFields
  /** Pass to `defineType({ validation: mod.typeValidation(), ... })` */
  typeValidation(): AnySchemaValidationBuilder | undefined
  /** Strongly typed lookup for `defineField({ validation: mod.field('title') })` */
  field<K extends keyof TFields & string>(path: K): AnySchemaValidationBuilder | undefined
  /** Strongly typed lookup for `options: { isUnique: mod.isUnique('slug') }` */
  isUnique<K extends SlugEntryKeys<TFields>>(path: K): SlugIsUniqueValidator
}

function isSlugEntry(entry: unknown): entry is SlugFieldValidationEntry {
  return (
    typeof entry === 'object' &&
    entry !== null &&
    !Array.isArray(entry) &&
    ('validation' in entry || 'isUnique' in entry)
  )
}

function toSchemaValidationValue(
  raw: ValidationRuleCallback | readonly ValidationRuleCallback[] | undefined,
): SchemaValidationValue | undefined {
  if (raw === undefined) return undefined
  if (Array.isArray(raw)) {
    return raw as unknown as SchemaValidationValue
  }
  return raw as unknown as SchemaValidationValue
}

function toUniversalBuilder(
  raw: SchemaValidationValue | undefined,
): AnySchemaValidationBuilder | undefined {
  return raw as unknown as AnySchemaValidationBuilder | undefined
}

/**
 * Declares validation rules for a single Sanity schema type in a dedicated,
 * UI-free `*.validation.ts` module.
 */
export function defineValidationModule<
  const TType extends string,
  const TFields extends ValidationFieldsMap = ValidationFieldsMap,
>(
  definition: ValidationModuleDefinition<TType, TFields> & {
    fields?: TFields & ValidationFieldsMap
  },
): ValidationModule<TType, TFields> {
  if (!definition.type || typeof definition.type !== 'string') {
    throw new Error('defineValidationModule requires a non-empty string `type`')
  }

  const fields = (definition.fields ?? {}) as TFields
  const rootValidation = toSchemaValidationValue(definition.validation)

  return {
    [VALIDATION_MODULE_BRAND]: true,
    type: definition.type,
    validation: rootValidation,
    fields,
    typeValidation() {
      return toUniversalBuilder(rootValidation)
    },
    field(path) {
      const entry: ValidationEntry | undefined = fields[path]
      if (entry === undefined) {
        throw new Error(`Unknown validation field path "${path}" on type "${definition.type}"`)
      }
      const raw = isSlugEntry(entry) ? entry.validation : entry
      return toUniversalBuilder(toSchemaValidationValue(raw))
    },
    isUnique(path) {
      const entry = fields[path]
      if (!isSlugEntry(entry) || typeof entry.isUnique !== 'function') {
        throw new Error(
          `Validation entry "${path}" on type "${definition.type}" does not define an \`isUnique\` function`,
        )
      }
      return entry.isUnique
    },
  }
}

/**
 * Runtime type guard for {@link ValidationModule}.
 */
export function isValidationModule(value: unknown): value is ValidationModule {
  return (
    typeof value === 'object' &&
    value !== null &&
    VALIDATION_MODULE_BRAND in value &&
    Reflect.get(value, VALIDATION_MODULE_BRAND) === true
  )
}

/**
 * Collects {@link ValidationModule} instances from an array of ES module namespace objects
 * (supporting both `export default` and named exports) and fails on duplicate `type` names.
 */
export function collectValidationModules(
  moduleNamespaces: readonly Record<string, unknown>[],
): ValidationModule[] {
  const seenTypes = new Map<string, ValidationModule>()

  for (const ns of moduleNamespaces) {
    if (!ns || typeof ns !== 'object') continue

    const exportedModules = new Set<ValidationModule>()
    for (const exportedValue of Object.values(ns)) {
      if (isValidationModule(exportedValue)) {
        exportedModules.add(exportedValue)
      } else if (Array.isArray(exportedValue)) {
        for (const item of exportedValue) {
          if (isValidationModule(item)) {
            exportedModules.add(item)
          }
        }
      }
    }

    for (const mod of exportedModules) {
      const existing = seenTypes.get(mod.type)
      if (existing && existing !== mod) {
        throw new Error(
          `Duplicate validation module for schema type "${mod.type}". Each schema type must have at most one validation module.`,
        )
      }
      seenTypes.set(mod.type, mod)
    }
  }

  return Array.from(seenTypes.values())
}

/**
 * Extracts `{ validation, isUnique }` from a {@link ValidationEntry}.
 */
export function normalizeValidationEntry(entry: ValidationEntry): {
  validation?: SchemaValidationValue
  isUnique?: SlugIsUniqueValidator
} {
  if (isSlugEntry(entry)) {
    return {
      validation: toSchemaValidationValue(entry.validation),
      isUnique: entry.isUnique,
    }
  }
  return {validation: toSchemaValidationValue(entry)}
}
