import {Schema} from '@sanity/schema'
import {
  builtinTypes,
  groupProblems,
  type ManifestSchemaType,
  validateSchema,
  validationFromManifest,
  ValidationError,
} from '@sanity/schema/_internal'
import {
  type Schema as CompiledSchema,
  type SchemaValidationValue,
  type SlugIsUniqueValidator,
} from '@sanity/types'
import {inferFromSchema} from '@sanity/validation/_internal'

import {normalizeValidationEntry, type ValidationModule} from './runtime'

/**
 * Parsed segment of a validation path expression such as `sections[hero].cta.url`
 * or `body[block]@link.href`.
 */
export type ValidationPathSegment =
  | {kind: 'field'; name: string}
  | {kind: 'arrayMember'; member: string}
  | {kind: 'annotation'; name: string}

interface HydrationAssignment {
  node: MutableManifestNode
  validation?: SchemaValidationValue
  hasValidation: boolean
  isUnique?: SlugIsUniqueValidator
}

interface MutableManifestNode {
  name?: string
  type?: string
  hidden?: unknown
  readOnly?: unknown
  validation?: unknown
  options?: Record<string, unknown>
  fields?: MutableManifestNode[]
  of?: MutableManifestNode[]
  marks?: {
    annotations?: MutableManifestNode[]
    [key: string]: unknown
  }
  fieldsets?: MutableManifestNode[]
  to?: MutableManifestNode[]
  [key: string]: unknown
}

export interface HydrationDiagnostics {
  /** Paths whose `hidden: 'conditional'` flag was cleared so headless validation treats them as visible */
  strippedConditionalHiddenPaths: string[]
  /** Paths whose `readOnly: 'conditional'` flag was cleared on manifest hydration */
  strippedConditionalReadOnlyPaths: string[]
  /** Paths in the manifest that still carry inline `{flag: 'custom' | 'media'}` rules without a `*.validation.*` entry */
  unextractedCustomValidatorPaths: string[]
  /** Schema type names hydrated from validation modules */
  moduleTypes: string[]
  /** Total number of schema type + field/member paths hydrated from validation modules */
  hydratedPathCount: number
}

export interface HydrateValidationSchemaOptions {
  /** Compiled schema name (defaults to `'validation'`) */
  name?: string
  /** Serialized manifest schema types produced by `extractManifestSchemaTypes` */
  manifestTypes: readonly ManifestSchemaType[]
  /** Collected `ValidationModule` entries from `*.validation.*` files */
  modules: readonly ValidationModule[]
  /** Run Sanity schema structure validation before compilation (default `true`) */
  validateSchema?: boolean
  /**
   * Throw when the manifest contains `{flag: 'custom' | 'media'}` validators that were not
   * replaced by a `*.validation.*` module (default `true`).
   */
  strictCustomExtraction?: boolean
  /** Throw when a `*.validation.*` path does not resolve in `manifestTypes` (default `true`) */
  strictOrphanPaths?: boolean
}

export interface HydrateValidationSchemaResult {
  schema: CompiledSchema
  diagnostics: HydrationDiagnostics
}

let cachedBuiltinSchema: CompiledSchema | undefined

function getBuiltinSchema(): CompiledSchema {
  if (!cachedBuiltinSchema) {
    cachedBuiltinSchema = Schema.compile({
      name: 'studio',
      types: builtinTypes,
    })
    inferFromSchema(cachedBuiltinSchema)
  }
  return cachedBuiltinSchema
}

/**
 * Parses a strict-boundary validation path grammar into ordered AST segments.
 *
 * Supported syntax:
 * - `title` -> `[field('title')]`
 * - `seo.canonicalUrl` -> `[field('seo'), field('canonicalUrl')]`
 * - `tags[string]` -> `[field('tags'), arrayMember('string')]`
 * - `sections[hero].cta.url` -> `[field('sections'), arrayMember('hero'), field('cta'), field('url')]`
 * - `body[block]@link.href` -> `[field('body'), arrayMember('block'), annotation('link'), field('href')]`
 * - `body[block][callout].message` -> `[field('body'), arrayMember('block'), arrayMember('callout'), field('message')]`
 * - `[block]@link.href` -> `[arrayMember('block'), annotation('link'), field('href')]`
 */
export function parseValidationPath(path: string): ValidationPathSegment[] {
  if (!path || typeof path !== 'string') {
    throw new Error('Validation field path must be a non-empty string')
  }

  const segments: ValidationPathSegment[] = []
  let index = 0

  while (index < path.length) {
    const ch = path[index]

    if (ch === '.') {
      index += 1
      if (index >= path.length) {
        throw new Error(`Invalid trailing "." in validation path "${path}"`)
      }
      const next = readIdentifier(path, index)
      if (!next.value) {
        throw new Error(`Expected field name after "." in validation path "${path}"`)
      }
      segments.push({kind: 'field', name: next.value})
      index = next.nextIndex
      continue
    }

    if (ch === '[') {
      const closeIndex = path.indexOf(']', index + 1)
      if (closeIndex === -1) {
        throw new Error(`Unclosed "[" in validation path "${path}"`)
      }
      const member = path.slice(index + 1, closeIndex).trim()
      if (!member) {
        throw new Error(`Empty "[]" member selector in validation path "${path}"`)
      }
      segments.push({kind: 'arrayMember', member})
      index = closeIndex + 1
      continue
    }

    if (ch === '@') {
      index += 1
      const next = readIdentifier(path, index)
      if (!next.value) {
        throw new Error(`Expected annotation name after "@" in validation path "${path}"`)
      }
      segments.push({kind: 'annotation', name: next.value})
      index = next.nextIndex
      continue
    }

    if (segments.length === 0) {
      const next = readIdentifier(path, index)
      if (!next.value) {
        throw new Error(`Unexpected character "${ch}" in validation path "${path}"`)
      }
      segments.push({kind: 'field', name: next.value})
      index = next.nextIndex
      continue
    }

    throw new Error(`Unexpected token "${ch}" at position ${index} in validation path "${path}"`)
  }

  return segments
}

function readIdentifier(input: string, startIndex: number): {value: string; nextIndex: number} {
  let cursor = startIndex
  while (cursor < input.length) {
    const c = input[cursor]
    if (c === '.' || c === '[' || c === '@') {
      break
    }
    cursor += 1
  }
  return {
    value: input.slice(startIndex, cursor),
    nextIndex: cursor,
  }
}

/**
 * Resolves an array member or annotation selector. An explicit `name` match wins over a `type`
 * match, and a selector that matches several members by type alone is ambiguous: the author must
 * give those members distinct names so validation never binds to the wrong one.
 */
function findNamedOrTyped(
  candidates: readonly MutableManifestNode[],
  selector: string,
  rootType: MutableManifestNode,
  rawPath: string,
): MutableManifestNode | undefined {
  const named = candidates.find((candidate) => candidate.name === selector)
  if (named) return named

  const typed = candidates.filter((candidate) => candidate.type === selector)
  if (typed.length > 1) {
    throw new Error(
      `Ambiguous validation path "${rootType.name}.${rawPath}": "${selector}" matches ${typed.length} members by type. Give those members distinct \`name\`s and select them by name.`,
    )
  }
  return typed[0]
}

function resolveManifestNode(
  rootType: MutableManifestNode,
  rawPath: string,
  typesByName: ReadonlyMap<string, MutableManifestNode>,
): MutableManifestNode {
  const segments = parseValidationPath(rawPath)
  let current: MutableManifestNode = rootType

  for (const segment of segments) {
    if (segment.kind === 'field') {
      const fields = current.fields
      if (!Array.isArray(fields)) {
        if (
          typeof current.type === 'string' &&
          current.type !== 'object' &&
          current.type !== 'document' &&
          typesByName.has(current.type)
        ) {
          throw new Error(
            `Cannot resolve field "${segment.name}" inside "${rootType.name}.${rawPath}" because "${current.name ?? current.type}" references named schema type "${current.type}". Define validation for "${current.type}" in its own ${current.type}.validation.ts module.`,
          )
        }
        throw new Error(
          `Orphan validation path "${rootType.name}.${rawPath}": "${current.name ?? current.type}" has no inline fields.`,
        )
      }
      const match = fields.find((f) => f.name === segment.name)
      if (!match) {
        throw new Error(
          `Orphan validation path "${rootType.name}.${rawPath}": field "${segment.name}" was not found.`,
        )
      }
      current = match
      continue
    }

    if (segment.kind === 'arrayMember') {
      const members = current.of
      if (!Array.isArray(members)) {
        throw new Error(
          `Orphan validation path "${rootType.name}.${rawPath}": "${current.name ?? current.type}" has no \`of\` members.`,
        )
      }
      const match = findNamedOrTyped(members, segment.member, rootType, rawPath)
      if (!match) {
        throw new Error(
          `Orphan validation path "${rootType.name}.${rawPath}": member "${segment.member}" was not found in \`of\`.`,
        )
      }
      current = match
      continue
    }

    const annotations = current.marks?.annotations
    if (!Array.isArray(annotations)) {
      throw new Error(
        `Orphan validation path "${rootType.name}.${rawPath}": "${current.name ?? current.type}" has no \`marks.annotations\`.`,
      )
    }
    const match = findNamedOrTyped(annotations, segment.name, rootType, rawPath)
    if (!match) {
      throw new Error(
        `Orphan validation path "${rootType.name}.${rawPath}": block annotation "${segment.name}" was not found.`,
      )
    }
    current = match
  }

  return current
}

/**
 * Walks the whole serialized rule tree, because `all`, `either` and `fields` carry their nested
 * rules in `constraint`, where a `custom` or `media` marker would otherwise go unnoticed.
 */
function hasCustomOrMediaFlag(manifestValidation: unknown): boolean {
  if (Array.isArray(manifestValidation)) {
    return manifestValidation.some(hasCustomOrMediaFlag)
  }
  if (typeof manifestValidation !== 'object' || manifestValidation === null) return false

  const flag = Reflect.get(manifestValidation, 'flag')
  if (flag === 'custom' || flag === 'media') return true

  return Object.values(manifestValidation).some(hasCustomOrMediaFlag)
}

function sanitizeAndConvertManifestNode(
  node: MutableManifestNode,
  nodePath: string,
  hydratedValidationNodes: ReadonlySet<MutableManifestNode>,
  diagnostics: HydrationDiagnostics,
): void {
  if (node.hidden === 'conditional') {
    delete node.hidden
    diagnostics.strippedConditionalHiddenPaths.push(nodePath)
  }

  if (node.readOnly === 'conditional') {
    delete node.readOnly
    diagnostics.strippedConditionalReadOnlyPaths.push(nodePath)
  }

  if ('validation' in node && !hydratedValidationNodes.has(node)) {
    if (hasCustomOrMediaFlag(node.validation)) {
      diagnostics.unextractedCustomValidatorPaths.push(nodePath)
    }
    node.validation = validationFromManifest(node.validation)
  }

  if (Array.isArray(node.fields)) {
    for (const field of node.fields) {
      const nextPath = field.name ? `${nodePath}.${field.name}` : nodePath
      sanitizeAndConvertManifestNode(field, nextPath, hydratedValidationNodes, diagnostics)
    }
  }

  if (Array.isArray(node.of)) {
    for (const member of node.of) {
      const memberLabel = member.name ?? member.type ?? 'unknown'
      sanitizeAndConvertManifestNode(
        member,
        `${nodePath}[${memberLabel}]`,
        hydratedValidationNodes,
        diagnostics,
      )
    }
  }

  if (Array.isArray(node.marks?.annotations)) {
    for (const annotation of node.marks.annotations) {
      const annLabel = annotation.name ?? annotation.type ?? 'unknown'
      sanitizeAndConvertManifestNode(
        annotation,
        `${nodePath}@${annLabel}`,
        hydratedValidationNodes,
        diagnostics,
      )
    }
  }

  if (Array.isArray(node.fieldsets)) {
    for (const fieldset of node.fieldsets) {
      if (fieldset.hidden === 'conditional') {
        delete fieldset.hidden
        diagnostics.strippedConditionalHiddenPaths.push(
          `${nodePath}#fieldset(${fieldset.name ?? 'unknown'})`,
        )
      }
      if (fieldset.readOnly === 'conditional') {
        delete fieldset.readOnly
        diagnostics.strippedConditionalReadOnlyPaths.push(
          `${nodePath}#fieldset(${fieldset.name ?? 'unknown'})`,
        )
      }
    }
  }

  if (Array.isArray(node.to)) {
    for (const target of node.to) {
      if (target.hidden === 'conditional') delete target.hidden
      if (target.readOnly === 'conditional') delete target.readOnly
    }
  }
}

/**
 * Combines serialized `ManifestSchemaType[]` (structural types stripped of JSX/React/UI)
 * with live validation modules (`*.validation.ts`) and compiles an executable headless Sanity `Schema`.
 */
export function hydrateValidationSchema(
  options: HydrateValidationSchemaOptions,
): HydrateValidationSchemaResult {
  const {
    name = 'validation',
    manifestTypes,
    modules,
    validateSchema: shouldValidateSchema = true,
    strictCustomExtraction = true,
    strictOrphanPaths = true,
  } = options

  // Structured clone avoids mutating caller-owned manifest JSON while also giving mutable nodes.
  const clonedTypes = structuredClone(manifestTypes) as unknown as MutableManifestNode[]
  const typesByName = new Map<string, MutableManifestNode>()

  for (const typeNode of clonedTypes) {
    if (typeof typeNode.name === 'string') {
      typesByName.set(typeNode.name, typeNode)
    }
  }

  const diagnostics: HydrationDiagnostics = {
    strippedConditionalHiddenPaths: [],
    strippedConditionalReadOnlyPaths: [],
    unextractedCustomValidatorPaths: [],
    moduleTypes: [],
    hydratedPathCount: 0,
  }

  const assignments: HydrationAssignment[] = []
  const hydratedValidationNodes = new Set<MutableManifestNode>()

  for (const mod of modules) {
    const rootType = typesByName.get(mod.type)
    if (!rootType) {
      if (strictOrphanPaths) {
        throw new Error(
          `Orphan validation module for unknown schema type "${mod.type}". Ensure "${mod.type}" is present in manifestTypes.`,
        )
      }
      continue
    }

    diagnostics.moduleTypes.push(mod.type)

    if (mod.validation !== undefined) {
      assignments.push({
        node: rootType,
        validation: mod.validation,
        hasValidation: true,
      })
      hydratedValidationNodes.add(rootType)
      diagnostics.hydratedPathCount += 1
    }

    for (const [fieldPath, rawEntry] of Object.entries(mod.fields)) {
      let targetNode: MutableManifestNode
      try {
        targetNode = resolveManifestNode(rootType, fieldPath, typesByName)
      } catch (err) {
        if (strictOrphanPaths) {
          throw err
        }
        continue
      }

      const normalized = normalizeValidationEntry(rawEntry)
      const hasValidation = normalized.validation !== undefined
      if (hasValidation) {
        hydratedValidationNodes.add(targetNode)
      }
      assignments.push({
        node: targetNode,
        validation: normalized.validation,
        hasValidation,
        isUnique: normalized.isUnique,
      })
      diagnostics.hydratedPathCount += 1
    }
  }

  for (const typeNode of clonedTypes) {
    const rootName = typeNode.name ?? typeNode.type ?? 'unknown'
    sanitizeAndConvertManifestNode(typeNode, rootName, hydratedValidationNodes, diagnostics)
  }

  if (strictCustomExtraction && diagnostics.unextractedCustomValidatorPaths.length > 0) {
    throw new Error(
      `Found inline custom/media validator(s) in schema manifest without corresponding strict-boundary *.validation.* entries at: ${diagnostics.unextractedCustomValidatorPaths.join(', ')}. Move those validators into dedicated *.validation.ts modules.`,
    )
  }

  // Attach live validation functions and slug `isUnique` handlers after JSON manifest conversion
  // so `validationFromManifest` never wipes live Rule callbacks.
  for (const assignment of assignments) {
    if (assignment.hasValidation) {
      assignment.node.validation = assignment.validation
    }
    if (assignment.isUnique) {
      assignment.node.options = {
        ...assignment.node.options,
        isUnique: assignment.isUnique,
      }
    }
  }

  if (shouldValidateSchema) {
    const validated = validateSchema(clonedTypes, {parentTypes: builtinTypes}).getTypes()
    const grouped = groupProblems(validated)
    const errors = grouped.filter((group) =>
      group.problems.some((problem) => problem.severity === 'error'),
    )
    if (errors.length > 0) {
      throw new ValidationError(errors)
    }
  }

  const compiled = Schema.compile({
    name,
    types: clonedTypes,
    parent: getBuiltinSchema(),
  })

  inferFromSchema(compiled)

  return {
    schema: compiled,
    diagnostics,
  }
}

export type {ManifestSchemaType}
