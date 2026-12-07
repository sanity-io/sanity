// One way in to variant definitions (rule 5). Content Lake stores a definition's `conditions` in
// one of two shapes: the keyed list main writes since sanity#16464 (`[{_key, name, value}]`), or
// the older object (`{audience: 'members'}`). Plugins only ever see the list. A shape the adapter
// does not know is reported, never crashed on: the 7 Dec crash was an object reader given a list.
//
// Turned the right way round from the old studio's data/legacyConditions.ts, which converted lists
// back to objects.

/** Main's condition item (`VariantCondition` in sanity's core types). */
export interface Condition {
  _key: string
  _type?: 'condition'
  name: string
  value: string
}

export type ConditionsShape = 'list' | 'object' | 'empty' | 'unknown'

export interface ConditionsResult {
  conditions: Condition[]
  shape: ConditionsShape
  /** Plain words for the health page, one per problem. Empty when the value was read in full. */
  problems: string[]
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Reads `conditions` in any stored shape into main's list shape. */
export function readConditions(raw: unknown): ConditionsResult {
  if (raw === undefined || raw === null) return {conditions: [], shape: 'empty', problems: []}

  if (Array.isArray(raw)) {
    const problems: string[] = []
    const conditions: Condition[] = []
    raw.forEach((item: unknown, index) => {
      if (!isRecord(item) || typeof item.name !== 'string' || typeof item.value !== 'string') {
        problems.push(`Item ${index + 1} has no text name and value, skipped`)
        return
      }
      conditions.push({
        _key: typeof item._key === 'string' ? item._key : item.name,
        _type: 'condition',
        name: item.name,
        value: item.value,
      })
    })
    return {conditions, shape: 'list', problems}
  }

  if (isRecord(raw)) {
    const problems: string[] = []
    const conditions: Condition[] = []
    for (const [name, value] of Object.entries(raw)) {
      if (typeof value !== 'string') {
        problems.push(`"${name}" has a value that is not text, skipped`)
        continue
      }
      conditions.push({_key: name, _type: 'condition', name, value})
    }
    return {conditions, shape: 'object', problems}
  }

  return {
    conditions: [],
    shape: 'unknown',
    problems: [`Unknown shape: ${typeof raw}, expected a list or an object`],
  }
}

/** A variant definition as the plugins expect it. */
export interface VariantDefinition {
  _id: string
  title: string
  priority: number
  conditions: Condition[]
  /** The stored shape, so the health page can count definitions still to migrate. */
  storedShape: ConditionsShape
  problems: string[]
}

/** Reads one stored definition. Never throws. */
export function readDefinition(raw: unknown): VariantDefinition {
  const doc = isRecord(raw) ? raw : {}
  const metadata = isRecord(doc.metadata) ? doc.metadata : {}
  const read = readConditions(doc.conditions)
  const problems = [...read.problems]
  if (typeof doc._id !== 'string') problems.push('No _id')
  return {
    _id: typeof doc._id === 'string' ? doc._id : '(no id)',
    title:
      typeof metadata.title === 'string'
        ? metadata.title
        : typeof doc.title === 'string'
          ? doc.title
          : '(untitled)',
    priority: typeof doc.priority === 'number' ? doc.priority : 0,
    conditions: read.conditions,
    storedShape: read.shape,
    problems,
  }
}

export interface AdapterReport {
  total: number
  byShape: Record<ConditionsShape, number>
  withProblems: VariantDefinition[]
  definitions: VariantDefinition[]
}

/** Reads a batch and summarises it for the health page. Green means `withProblems` is empty. */
export function readDefinitions(raw: unknown): AdapterReport {
  const list = Array.isArray(raw) ? raw : []
  const definitions = list.map(readDefinition)
  const byShape: Record<ConditionsShape, number> = {list: 0, object: 0, empty: 0, unknown: 0}
  for (const d of definitions) byShape[d.storedShape] += 1
  return {
    total: definitions.length,
    byShape,
    withProblems: definitions.filter((d) => d.problems.length > 0),
    definitions,
  }
}

/** The GROQ every definition read goes through. Plugins call readDefinitions on its result. */
export const DEFINITIONS_QUERY = `*[_type == "system.variant"]{_id, priority, conditions, metadata}`
