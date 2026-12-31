import {
  type AnyDefinition,
  type DefinitionFieldName,
  type FieldByName,
  type NamedDefinition,
} from './infer'
import {type Model} from './model'

/** What an agent is told about a field, beside its type */
export interface AgentFieldMetadata {
  /** What the field is for, in a sentence */
  purpose?: string
  examples?: readonly string[]
  /** Leave the field out of what agents see or write */
  exclude?: boolean
}

type NestedAgentMetadata<D> = D extends AnyDefinition & {readonly fields: readonly AnyDefinition[]}
  ? {fields?: AgentFieldsMetadata<D>}
  : unknown

export type AgentFieldsMetadata<D extends AnyDefinition> = {
  [N in DefinitionFieldName<D>]?: AgentFieldMetadata & NestedAgentMetadata<FieldByName<D, N>>
}

export interface AgentTypeMetadata<D extends AnyDefinition> {
  purpose?: string
  fields?: AgentFieldsMetadata<D>
}

export interface AgentMetadataLayer<Name extends string = string> {
  readonly kind: 'agentMetadata'
  readonly typeName: Name
  readonly metadata: AgentTypeMetadata<AnyDefinition>
}

/**
 * Another layer over the same model, checked the same way as `defineForm()`: a field the model
 * doesn't have is a type error.
 */
export function defineAgentMetadata<D extends NamedDefinition>(
  type: D,
  metadata: AgentTypeMetadata<NoInfer<D>>,
): AgentMetadataLayer<D['name']> {
  return {
    kind: 'agentMetadata',
    typeName: type.name,
    metadata: metadata as AgentMetadataLayer['metadata'],
  }
}

export interface AgentFieldDescription {
  name: string
  type: string
  purpose?: string
  examples?: readonly string[]
  fields?: AgentFieldDescription[]
}

export interface AgentTypeDescription {
  name: string
  type: string
  purpose?: string
  fields: AgentFieldDescription[]
}

function describeFields(
  fields: readonly AnyDefinition[] | undefined,
  metadata: {readonly [name: string]: (AgentFieldMetadata & {fields?: unknown}) | undefined} = {},
): AgentFieldDescription[] {
  return (fields ?? []).flatMap((field) => {
    const name = field.name ?? field.type
    const meta = metadata[name]
    if (meta?.exclude) return []
    const nested = field.fields
      ? describeFields(field.fields, (meta?.fields ?? {}) as typeof metadata)
      : undefined
    return [
      {
        name,
        type: field.type,
        ...(meta?.purpose ? {purpose: meta.purpose} : {}),
        ...(meta?.examples ? {examples: meta.examples} : {}),
        ...(nested ? {fields: nested} : {}),
      },
    ]
  })
}

/** The model as agents see it: types, fields and what they are for, with no Studio code */
export function describeModelForAgents(
  model: Model,
  layers: readonly AgentMetadataLayer[] = [],
): AgentTypeDescription[] {
  const byType = new Map(layers.map((layer) => [layer.typeName, layer.metadata]))
  return model.types.map((type) => {
    const metadata = byType.get(type.name)
    return {
      name: type.name,
      type: type.type,
      ...(metadata?.purpose ? {purpose: metadata.purpose} : {}),
      fields: describeFields(type.fields, metadata?.fields as Parameters<typeof describeFields>[1]),
    }
  })
}
