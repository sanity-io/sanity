import {
  type ArraySchemaType,
  type BlockDefinition,
  type BooleanSchemaType,
  type CrossDatasetReferenceSchemaType,
  type FileSchemaType,
  type GlobalDocumentReferenceSchemaType,
  type MultiFieldSet,
  type NumberSchemaType,
  type ObjectField,
  type ObjectSchemaType,
  type ReferenceSchemaType,
  type Rule,
  type RuleSpec,
  type Schema,
  type SchemaType,
  type SchemaValidationValue,
  type SpanSchemaType,
  type StringSchemaType,
} from '@sanity/types'
import {dequal as isEqual} from 'dequal/lite'
import startCase from 'lodash-es/startCase.js'
import {type ComponentType, type ReactNode} from 'react'

import {isInternalValidator} from '../legacy/internalValidators'
import {isGuessedPreview} from '../legacy/preview/createPreviewGetter'
import {Rule as ConcreteRuleClass} from '../legacy/Rule'
import {Schema as SchemaBuilder} from '../legacy/Schema'
import {builtinTypes} from '../sanity/builtinTypes'
import {
  getCustomFields,
  getDefinedTypeName,
  isCrossDatasetReference,
  isCustomized,
  isDefined,
  isGlobalDocumentReference,
  isPrimitive,
  isRecord,
  isReference,
  isString,
  isType,
} from './manifestTypeHelpers'
import {
  type CreateWorkspaceManifest,
  type ManifestField,
  type ManifestFieldset,
  type ManifestSchemaType,
  type ManifestSerializable,
  type ManifestTitledValue,
  type ManifestTool,
  type ManifestValidationGroup,
  type ManifestValidationRule,
  type MediaLibraryConfig,
} from './manifestTypes'

export interface ManifestWorkspaceInput {
  name: string
  title?: string
  subtitle?: string
  basePath: string
  projectId: string
  dataset: string
  icon?: ComponentType | ReactNode
  mediaLibrary?: MediaLibraryConfig
  schema: Schema
  tools: ManifestToolInput[]
}

export interface ManifestToolInput {
  title: string
  name: string
  icon?: ComponentType | ReactNode
  __internalApplicationType?: string
}

export type IconResolver = (props: {
  icon?: ComponentType | ReactNode
  title: string
  subtitle?: string
}) => string | undefined | Promise<string | undefined>

interface Context {
  schema: Schema
}

type SchemaTypeKey =
  | keyof ArraySchemaType
  | keyof BooleanSchemaType
  | keyof FileSchemaType
  | keyof NumberSchemaType
  | keyof ObjectSchemaType
  | keyof StringSchemaType
  | keyof ReferenceSchemaType
  | keyof BlockDefinition
  | 'group' // we strip this from fields

type Validation = {validation: ManifestValidationGroup[]} | Record<string, never>
type ObjectFields = {fields: ManifestField[]} | Record<string, never>
type SerializableProp = ManifestSerializable | ManifestSerializable[] | undefined
type ManifestValidationFlag = ManifestValidationRule['flag']
type ValidationRuleTransformer = (rule: RuleSpec) => ManifestValidationRule | undefined

const MAX_CUSTOM_PROPERTY_DEPTH = 5

const noopIconResolver: IconResolver = () => undefined

export async function extractCreateWorkspaceManifest(
  workspace: ManifestWorkspaceInput,
  iconResolver: IconResolver = noopIconResolver,
): Promise<CreateWorkspaceManifest> {
  const serializedSchema = extractManifestSchemaTypes(workspace.schema)
  const serializedTools = await extractManifestTools(workspace.tools, iconResolver)

  return {
    name: workspace.name,
    title: workspace.title,
    subtitle: workspace.subtitle,
    basePath: workspace.basePath,
    projectId: workspace.projectId,
    dataset: workspace.dataset,
    icon: await iconResolver({
      icon: workspace.icon,
      title: workspace.title ?? workspace.name,
      subtitle: workspace.subtitle,
    }),
    mediaLibrary: workspace.mediaLibrary,
    schema: serializedSchema,
    tools: serializedTools,
  }
}

/**
 * Extracts all serializable properties from userland schema types,
 * so they best-effort can be used as definitions for Schema.compile
 . */
export function extractManifestSchemaTypes(schema: Schema): ManifestSchemaType[] {
  const typeNames = schema.getTypeNames()
  const context = {schema}

  const studioDefaultTypeNames = SchemaBuilder.compile({
    name: 'default',
    types: builtinTypes,
  }).getTypeNames()

  return typeNames
    .filter((typeName) => !studioDefaultTypeNames.includes(typeName))
    .map((typeName) => schema.get(typeName))
    .filter((type): type is SchemaType => typeof type !== 'undefined')
    .map((type) => transformType(type, context))
}

function transformCommonTypeFields(
  type: SchemaType & {fieldset?: string},
  typeName: string,
  context: Context,
): Omit<ManifestSchemaType, 'name' | 'title' | 'type'> {
  const arrayProps =
    typeName === 'array' && type.jsonType === 'array' ? transformArrayMember(type, context) : {}

  const referenceProps = isReference(type) ? transformReference(type) : {}
  const crossDatasetRefProps = isCrossDatasetReference(type)
    ? transformCrossDatasetReference(type)
    : {}
  const globalRefProps = isGlobalDocumentReference(type)
    ? transformGlobalDocumentReference(type)
    : {}

  const objectFields: ObjectFields =
    type.jsonType === 'object' && type.type && isCustomized(type)
      ? {
          fields: getCustomFields(type).map((objectField) => transformField(objectField, context)),
        }
      : {}

  return {
    ...retainCustomTypeProps(type),
    ...transformValidation(type.validation),
    ...ensureString('description', type.description),
    ...objectFields,
    ...arrayProps,
    ...referenceProps,
    ...crossDatasetRefProps,
    ...globalRefProps,
    ...ensureConditional('readOnly', type.readOnly),
    ...ensureConditional('hidden', type.hidden),
    ...transformFieldsets(type),
    // fieldset prop gets instrumented via getCustomFields
    ...ensureString('fieldset', type.fieldset),
    ...transformBlockType(type, context),
    ...transformPreview(type),
  }
}

/**
 * Only `select` is serializable: `prepare` and `component` are functions. A consumer that finds
 * `preview` on a type can resolve title, subtitle and media from the selected paths, but should
 * treat the result as approximate, since a `prepare` function may have reshaped it.
 * Previews inferred by the schema compiler are left out, so `preview` only exists when the
 * type declared one.
 */
function transformPreview(type: SchemaType): Pick<ManifestSchemaType, 'preview'> {
  if (type.jsonType !== 'object' || !('preview' in type) || isGuessedPreview(type.preview)) {
    return {}
  }
  const select = Object.fromEntries(
    Object.entries(type.preview?.select ?? {}).filter(
      (entry): entry is [string, string] => isString(entry[1]) && entry[1] !== '',
    ),
  )
  return Object.keys(select).length ? {preview: {select}} : {}
}

function transformFieldsets(
  type: SchemaType,
): {fieldsets: ManifestFieldset[]} | Record<string, never> {
  if (type.jsonType !== 'object') {
    return {}
  }
  const fieldsets = type.fieldsets
    ?.filter((fs): fs is MultiFieldSet => !fs.single)
    .map((fs) => {
      const options = isRecord(fs.options) ? {options: retainSerializableProps(fs.options)} : {}
      return {
        name: fs.name,
        ...ensureCustomTitle(fs.name, fs.title),
        ...ensureString('description', fs.description),
        ...ensureConditional('readOnly', fs.readOnly),
        ...ensureConditional('hidden', fs.hidden),
        ...options,
      }
    })

  return fieldsets?.length ? {fieldsets} : {}
}

function transformType(type: SchemaType, context: Context): ManifestSchemaType {
  const typeName = type.type ? type.type.name : type.jsonType

  return {
    ...transformCommonTypeFields(type, typeName, context),
    name: type.name,
    type: typeName,
    ...ensureCustomTitle(type.name, type.title),
  }
}

function retainCustomTypeProps(type: SchemaType): Record<string, SerializableProp> {
  const manuallySerializedFields: SchemaTypeKey[] = [
    //explicitly added
    'name',
    'title',
    'description',
    'readOnly',
    'hidden',
    'validation',
    'fieldsets',
    'fields',
    'to',
    'of',
    // not serialized
    'type',
    'jsonType',
    '__experimental_actions',
    '__experimental_formPreviewTitle',
    '__experimental_omnisearch_visibility',
    '__experimental_search',
    'components',
    'icon',
    'orderings',
    'preview',
    'groups',
    //only exists on fields
    'group',
    // we know about these, but let them be generically handled
    // deprecated
    // rows (from text)
    // initialValue
    // options
    // crossDatasetReference props
  ]
  const typeWithoutManuallyHandledFields = Object.fromEntries(
    Object.entries(type).filter(
      ([key]) => !manuallySerializedFields.includes(key as unknown as SchemaTypeKey),
    ),
  )
  return retainSerializableProps(typeWithoutManuallyHandledFields) as Record<
    string,
    SerializableProp
  >
}

function retainSerializableProps(maybeSerializable: unknown, depth = 0): SerializableProp {
  if (depth > MAX_CUSTOM_PROPERTY_DEPTH) {
    return undefined
  }

  if (!isDefined(maybeSerializable)) {
    return undefined
  }

  if (isPrimitive(maybeSerializable)) {
    // cull empty strings
    if (maybeSerializable === '') {
      return undefined
    }
    return maybeSerializable
  }

  // url-schemes ect..
  if (maybeSerializable instanceof RegExp) {
    return maybeSerializable.toString()
  }

  if (Array.isArray(maybeSerializable)) {
    const arrayItems = maybeSerializable
      .map((item) => retainSerializableProps(item, depth + 1))
      .filter((item): item is ManifestSerializable => isDefined(item))
    return arrayItems.length ? arrayItems : undefined
  }

  if (isRecord(maybeSerializable)) {
    const serializableEntries = Object.entries(maybeSerializable)
      .map(([key, value]) => {
        return [key, retainSerializableProps(value, depth + 1)]
      })
      .filter(([, value]) => isDefined(value))
    return serializableEntries.length ? Object.fromEntries(serializableEntries) : undefined
  }

  return undefined
}

function transformField(field: ObjectField & {fieldset?: string}, context: Context): ManifestField {
  const fieldType = field.type
  const typeName = getDefinedTypeName(fieldType) ?? fieldType.name
  return {
    ...transformCommonTypeFields(fieldType, typeName, context),
    name: field.name,
    type: typeName,
    ...ensureCustomTitle(field.name, fieldType.title),
    // this prop gets added synthetically via getCustomFields
    ...ensureString('fieldset', field.fieldset),
  }
}

function transformArrayMember(
  arrayMember: ArraySchemaType,
  context: Context,
): Pick<ManifestField, 'of'> {
  return {
    of: arrayMember.of.map((type) => {
      const typeName = getDefinedTypeName(type) ?? type.name
      return {
        ...transformCommonTypeFields(type, typeName, context),
        type: typeName,
        ...(typeName === type.name ? {} : {name: type.name}),
        ...ensureCustomTitle(type.name, type.title),
      }
    }),
  }
}

function transformReference(reference: ReferenceSchemaType): Pick<ManifestSchemaType, 'to'> {
  return {
    to: (reference.to ?? []).map((type) => {
      return {
        ...retainCustomTypeProps(type),
        type: type.name,
      }
    }),
  }
}

function transformCrossDatasetReference(
  reference: CrossDatasetReferenceSchemaType,
): Pick<ManifestSchemaType, 'to' | 'preview'> {
  return {
    to: (reference.to ?? []).map((crossDataset) => {
      const preview = crossDataset.preview?.select
        ? {preview: {select: crossDataset.preview.select}}
        : {}
      return {
        type: crossDataset.type,
        ...ensureCustomTitle(crossDataset.type, crossDataset.title),
        ...preview,
      }
    }),
  }
}

function transformGlobalDocumentReference(
  reference: GlobalDocumentReferenceSchemaType,
): Pick<ManifestSchemaType, 'to' | 'preview'> {
  return {
    to: (reference.to ?? []).map((crossDataset) => {
      const preview = crossDataset.preview?.select
        ? {preview: {select: crossDataset.preview.select}}
        : {}
      return {
        type: crossDataset.type,
        ...ensureCustomTitle(crossDataset.type, crossDataset.title),
        ...preview,
      }
    }),
  }
}

const transformTypeValidationRule: ValidationRuleTransformer = (rule) => {
  return {
    ...rule,
    constraint:
      'constraint' in rule &&
      (typeof rule.constraint === 'string'
        ? rule.constraint.toLowerCase()
        : retainSerializableProps(rule.constraint)),
  }
}

const validationRuleTransformers: Partial<
  Record<ManifestValidationFlag, ValidationRuleTransformer>
> = {
  type: transformTypeValidationRule,
}

function transformValidation(
  validation: SchemaValidationValue,
  options?: {keepUnconstrained?: boolean},
): Validation {
  const validationArray = (Array.isArray(validation) ? validation : [validation]).filter(
    (value): value is Rule => typeof value === 'object' && '_type' in value,
  )

  // we dont want type in the output as that is implicitly given by the typedef itself an will only bloat the payload
  const disallowedFlags = ['type']

  // Validation rules that refer to other fields use symbols, which cannot be serialized. It would
  // be possible to transform these to a serializable type, but we haven't implemented that for now.
  const disallowedConstraintTypes: (symbol | unknown)[] = [ConcreteRuleClass.FIELD_REF]

  const serializedValidation = validationArray
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    .map(({_rules, _message, _level}) => {
      const message: Partial<Pick<ManifestValidationGroup, 'message'>> =
        typeof _message === 'string' ? {message: _message} : {}

      const serializedRules = _rules
        .filter((rule) => {
          if (!('constraint' in rule)) {
            return options?.keepUnconstrained === true
          }

          const {flag, constraint} = rule

          // Built-in callbacks are inferred again from the type on reconstruction.
          // Serializing them as custom rules would replace them with unavailable validators.
          if (flag === 'custom' && isInternalValidator(constraint)) {
            return false
          }

          if (disallowedFlags.includes(flag)) {
            return false
          }

          return !(
            typeof constraint === 'object' &&
            'type' in constraint &&
            disallowedConstraintTypes.includes(constraint.type)
          )
        })
        .reduce<ManifestValidationRule[]>((rules, rule) => {
          const transformedRule =
            rule.flag === 'all' || rule.flag === 'either'
              ? transformGroupRule(rule, _rules)
              : (
                  validationRuleTransformers[rule.flag] ??
                  ((spec) => retainSerializableProps(spec) as ManifestValidationRule)
                )(rule)
          if (!transformedRule) {
            return rules
          }
          return [...rules, transformedRule]
        }, [])

      return {
        rules: serializedRules,
        level: _level,
        ...message,
      }
    })
    .filter((group) => !!group.rules.length)

  return serializedValidation.length ? {validation: serializedValidation} : {}
}

// `either` and `all` clone the field rule, so each child also carries checks the type implies
// (`uri` on url, `valid` from a list, built-in slug callbacks). Depth limits then drop the nested
// values and custom functions. Rebuilding those shells as unavailable validators fails every child,
// even though the parent rule infers the same checks again. Omit the copies that still match the parent.
function isImpliedChildSpec(spec: RuleSpec, ancestorRules: RuleSpec[]): boolean {
  if (
    (spec.flag === 'custom' || spec.flag === 'media') &&
    'constraint' in spec &&
    isInternalValidator(spec.constraint)
  ) {
    return true
  }

  if (spec.flag !== 'uri' && spec.flag !== 'valid') return false
  return ancestorRules.some((parent) => isEqual(parent, spec))
}

// A group child sits two levels under its `all` or `either` spec. Serializing from that depth keeps
// the same value-stripping `retainSerializableProps` already applies to nested rules.
const groupChildDepth = 2

function transformGroupRule(
  rule: RuleSpec,
  ancestorRules: RuleSpec[],
): ManifestValidationRule | undefined {
  const constraint = 'constraint' in rule ? rule.constraint : undefined
  if (!Array.isArray(constraint)) {
    return retainSerializableProps(rule) as ManifestValidationRule
  }

  const children = constraint
    .map((child) => serializeGroupChild(child, ancestorRules))
    .filter((child) => isDefined(child))

  return {flag: rule.flag, constraint: children as ManifestSerializable}
}

function serializeGroupChild(
  child: unknown,
  ancestorRules: RuleSpec[],
): Record<string, unknown> | undefined {
  if (!isRecord(child) || !('_rules' in child) || !Array.isArray(child._rules)) {
    const serialized = retainSerializableProps(child, groupChildDepth)
    return isRecord(serialized) ? serialized : undefined
  }

  // oxlint-disable-next-line no-deprecated -- rule specs are only exposed as internals
  const {_type, _level, _required, _message, _typeDef, _rules, _fieldRules} =
    child as unknown as Rule
  const rules = _rules.filter((spec) => !isImpliedChildSpec(spec, ancestorRules))
  const fieldRules = serializeFieldRules(_fieldRules)
  const clone: Record<string, unknown> = {_rules: rules}
  if (_type !== undefined) clone._type = _type
  if (_level !== undefined) clone._level = _level
  if (_required !== undefined) clone._required = _required
  if (_message !== undefined) clone._message = _message
  if (_typeDef !== undefined) clone._typeDef = _typeDef

  const serialized = retainSerializableProps(clone, groupChildDepth)
  if (!isRecord(serialized)) return fieldRules ? {_fieldRules: fieldRules} : undefined
  return fieldRules ? {...serialized, _fieldRules: fieldRules} : serialized
}

function serializeFieldRules(
  fieldRules: unknown,
): Record<string, ManifestValidationGroup[]> | undefined {
  if (!isRecord(fieldRules) || Array.isArray(fieldRules)) return undefined

  const entries = Object.entries(fieldRules).flatMap(([name, validation]) => {
    const groups = fieldValidationToGroups(validation)
    return groups && groups.length > 0 ? [[name, groups] as const] : []
  })
  return entries.length > 0 ? Object.fromEntries(entries) : undefined
}

// `fields()` stores callbacks, which serialization would drop. Run the ones that do not need a
// validation context and keep their rule specs, including flags that have no constraint value.
function fieldValidationToGroups(validation: unknown): ManifestValidationGroup[] | undefined {
  if (typeof validation === 'function') {
    if (validation.length >= 2) {
      return [{level: 'error', rules: [{flag: 'custom'}]}]
    }
    try {
      return fieldValidationToGroups(validation(new ConcreteRuleClass()))
    } catch {
      return [{level: 'error', rules: [{flag: 'custom'}]}]
    }
  }

  if (Array.isArray(validation)) {
    const groups = validation.flatMap((item) => fieldValidationToGroups(item) ?? [])
    return groups.length > 0 ? groups : undefined
  }

  const serialized = transformValidation(validation as SchemaValidationValue, {
    keepUnconstrained: true,
  })
  return 'validation' in serialized ? serialized.validation : undefined
}

function ensureCustomTitle(typeName: string, value: unknown) {
  const titleObject = ensureString('title', value)

  const defaultTitle = startCase(typeName)
  // omit title if its the same as default, to reduce payload
  if (titleObject.title === defaultTitle) {
    return {}
  }
  return titleObject
}

function ensureString<Key extends string>(key: Key, value: unknown) {
  if (typeof value === 'string') {
    return {
      [key]: value,
    }
  }

  return {}
}

function ensureConditional<const Key extends string>(key: Key, value: unknown) {
  if (typeof value === 'boolean') {
    return {
      [key]: value,
    }
  }

  if (typeof value === 'function') {
    return {
      [key]: 'conditional',
    }
  }

  return {}
}

function transformBlockType(
  blockType: SchemaType,
  context: Context,
): Pick<ManifestSchemaType, 'marks' | 'lists' | 'styles' | 'of'> | Record<string, never> {
  if (blockType.jsonType !== 'object' || !isType(blockType, 'block')) {
    return {}
  }

  const childrenField = blockType.fields?.find((field) => field.name === 'children') as
    | {type: ArraySchemaType}
    | undefined

  if (!childrenField) {
    return {}
  }
  const ofType = childrenField.type.of
  if (!ofType) {
    return {}
  }
  const spanType = ofType.find((memberType) => memberType.name === 'span') as
    | ObjectSchemaType
    | undefined
  if (!spanType) {
    return {}
  }
  const inlineObjectTypes = (ofType.filter((memberType) => memberType.name !== 'span') ||
    []) as ObjectSchemaType[]

  return {
    marks: {
      annotations: (spanType as SpanSchemaType).annotations.map((t) => transformType(t, context)),
      decorators: resolveEnabledDecorators(spanType),
    },
    lists: resolveEnabledListItems(blockType),
    styles: resolveEnabledStyles(blockType),
    of: inlineObjectTypes.map((t) => transformType(t, context)),
  }
}

function resolveEnabledStyles(blockType: ObjectSchemaType): ManifestTitledValue[] | undefined {
  const styleField = blockType.fields?.find((btField) => btField.name === 'style')
  return resolveTitleValueArray(styleField?.type?.options?.list)
}

function resolveEnabledDecorators(spanType: ObjectSchemaType): ManifestTitledValue[] | undefined {
  return 'decorators' in spanType ? resolveTitleValueArray(spanType.decorators) : undefined
}

function resolveEnabledListItems(blockType: ObjectSchemaType): ManifestTitledValue[] | undefined {
  const listField = blockType.fields?.find((btField) => btField.name === 'listItem')
  return resolveTitleValueArray(listField?.type?.options?.list)
}

function resolveTitleValueArray(possibleArray: unknown): ManifestTitledValue[] | undefined {
  if (!possibleArray || !Array.isArray(possibleArray)) {
    return undefined
  }
  const titledValues = possibleArray
    .filter(
      (d): d is {value: string; title?: string} => isRecord(d) && !!d.value && isString(d.value),
    )
    .map((item) => {
      return {
        value: item.value,
        ...ensureString('title', item.title),
      } satisfies ManifestTitledValue
    })
  if (!titledValues?.length) {
    return undefined
  }

  return titledValues
}

const extractManifestTools = async (
  tools: ManifestToolInput[],
  iconResolver: IconResolver = noopIconResolver,
): Promise<ManifestTool[]> =>
  Promise.all(
    tools.map(async (tool) => {
      const {title, name, icon, __internalApplicationType: type} = tool
      return {
        title,
        name,
        type: type || null,
        icon: await iconResolver({
          icon,
          title,
        }),
      } satisfies ManifestTool
    }),
  )
