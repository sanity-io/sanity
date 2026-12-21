import {Schema as SchemaBuilder, type SchemaValidationResult} from '@sanity/schema'
import {builtinTypes, groupProblems, validateSchema} from '@sanity/schema/_internal'
import {type SanityDocument, type Schema, type SchemaTypeDefinition} from '@sanity/types'
import {
  type DocumentValidationResult,
  type ValidateDocumentOptions,
  type ValidationClient,
  validateDocument,
} from '@sanity/validation'
import {inferFromSchema} from '@sanity/validation/_internal'

export interface HeadlessPluginConfig {
  name?: string
  plugins?: HeadlessPluginConfig[]
  schema?: {
    types?:
      | SchemaTypeDefinition[]
      | ((prev: SchemaTypeDefinition[], context: HeadlessConfigContext) => SchemaTypeDefinition[])
  }
}

export interface HeadlessConfigContext {
  projectId: string
  dataset: string
  name: string
}

export interface HeadlessWorkspaceConfig extends HeadlessPluginConfig {
  name?: string
  projectId?: string
  dataset?: string
}

const isError = (problem: SchemaValidationResult) => problem.severity === 'error'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isWorkspaceConfig(value: unknown): value is HeadlessWorkspaceConfig {
  return isRecord(value) && ('schema' in value || 'plugins' in value) && !('type' in value)
}

function flattenPlugins(
  plugin: HeadlessPluginConfig,
  visited = new Set<HeadlessPluginConfig>(),
): HeadlessPluginConfig[] {
  if (!plugin || typeof plugin !== 'object' || visited.has(plugin)) return []
  visited.add(plugin)
  const nested = Array.isArray(plugin.plugins)
    ? plugin.plugins.flatMap((child) => flattenPlugins(child, visited))
    : []
  return [...nested, plugin]
}

export function resolveSchemaTypesFromInput(
  input: unknown,
  workspaceName?: string,
): SchemaTypeDefinition[] {
  if (!input) return []

  if (Array.isArray(input)) {
    if (input.some(isWorkspaceConfig)) {
      const workspaces = input.filter(isWorkspaceConfig)
      const selected = workspaceName
        ? workspaces.find((w) => w.name === workspaceName)
        : workspaces[0]
      if (!selected) {
        throw new Error(`Workspace "${workspaceName ?? 'default'}" not found in extracted config.`)
      }
      return resolveSchemaTypesFromInput(selected)
    }
    return input.filter((item): item is SchemaTypeDefinition => isRecord(item))
  }

  if (isWorkspaceConfig(input)) {
    const context: HeadlessConfigContext = {
      name: typeof input.name === 'string' ? input.name : 'default',
      projectId: typeof input.projectId === 'string' ? input.projectId : '',
      dataset: typeof input.dataset === 'string' ? input.dataset : '',
    }
    const ordered = flattenPlugins(input)
    let types: SchemaTypeDefinition[] = []
    for (const item of ordered) {
      const schemaTypes = item.schema?.types
      if (!schemaTypes) continue
      if (Array.isArray(schemaTypes)) {
        types = [...types, ...schemaTypes]
      } else if (typeof schemaTypes === 'function') {
        types = schemaTypes(types, context)
      }
    }
    return types.filter((t): t is SchemaTypeDefinition => isRecord(t))
  }

  if (isRecord(input) && 'type' in input) {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- narrow checked object literal
    return [input as unknown as SchemaTypeDefinition]
  }

  return []
}

const HEADLESS_VIDEO_FALLBACK_TYPE: SchemaTypeDefinition = {
  name: 'sanity.video',
  type: 'object',
  title: 'Video',
  fields: [{name: 'asset', type: 'reference', to: [{type: 'sanity.fileAsset'}]}],
}

function usesTypeRecursively(types: SchemaTypeDefinition[], targetType: string): boolean {
  const seen = new Set<unknown>()
  function walk(node: unknown): boolean {
    if (!node || typeof node !== 'object' || seen.has(node)) return false
    seen.add(node)
    if (Array.isArray(node)) return node.some(walk)
    const record = node as Record<string, unknown>
    if (record.type === targetType) return true
    return walk(record.fields) || walk(record.of) || walk(record.to)
  }
  return walk(types)
}

export const builtinSchema: Schema = SchemaBuilder.compile({
  name: 'studio',
  types: builtinTypes,
})
inferFromSchema(builtinSchema)

export interface CompileValidationSchemaResult {
  schema: Schema
  types: SchemaTypeDefinition[]
  problems: Array<{path: Array<{name?: string; kind: string}>; problems: SchemaValidationResult[]}>
}

export function compileValidationSchema(
  input: unknown,
  options?: {workspace?: string; strictSchemaValidation?: boolean},
): CompileValidationSchemaResult {
  const resolved = resolveSchemaTypesFromInput(input, options?.workspace)
  const needsVideo =
    usesTypeRecursively(resolved, 'sanity.video') &&
    !resolved.some((t) => t.name === 'sanity.video')
  const types = needsVideo ? [...resolved, HEADLESS_VIDEO_FALLBACK_TYPE] : resolved

  const validated = validateSchema(types).getTypes()
  const problems = groupProblems(validated)
  const hasErrors = problems.some((group) => group.problems.some(isError))

  if (hasErrors && options?.strictSchemaValidation !== false) {
    const summary = problems
      .flatMap((g) =>
        g.problems
          .filter(isError)
          .map((p) => `${g.path.map((seg) => seg.name ?? seg.kind).join('.')}: ${p.message}`),
      )
      .join('; ')
    throw new Error(`Schema compilation failed: ${summary}`)
  }

  const compiled = SchemaBuilder.compile({
    name: options?.workspace ?? 'default',
    types: hasErrors && options?.strictSchemaValidation !== false ? [] : types,
    parent: builtinSchema,
  })

  return {
    schema: inferFromSchema(compiled as Schema),
    types,
    problems,
  }
}

export async function validateExtractedDocument(options: {
  document: SanityDocument
  schema: Schema
  client: ValidationClient
  validateReferenceTypes?: boolean
  getDocumentExists?: ValidateDocumentOptions['getDocumentExists']
  signal?: AbortSignal
}): Promise<DocumentValidationResult> {
  return validateDocument({
    document: options.document,
    schema: options.schema,
    client: options.client,
    customValidation: true,
    validateReferenceTypes: options.validateReferenceTypes ?? false,
    getDocumentExists: options.getDocumentExists,
    signal: options.signal,
  })
}
