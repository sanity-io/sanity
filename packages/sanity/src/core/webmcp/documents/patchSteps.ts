import {type PatchOperations} from '@sanity/client'
import {Mutation} from '@sanity/mutator'
import {isKeySegment, type Path, type PathSegment, type SanityDocument} from '@sanity/types'

import {randomKey} from '../../form/utils/randomKey'
import {isRecord} from '../../util/isRecord'
import {CapabilityError} from '../errors'
import {type CapabilityPatch} from '../types'

/**
 * One operation on one path. Edits are checked and sent in this form, so that the server applies
 * them in the order they were checked.
 *
 * @internal
 */
export type PatchStep = {pathString: string; path: Path} & (
  | {type: 'set' | 'setIfMissing'; value: unknown}
  | {type: 'unset'}
  | {type: 'inc' | 'dec'; value: number}
  | {type: 'insert'; position: 'before' | 'after' | 'replace'; items: unknown[]}
)

const OPERATORS = new Set(['set', 'setIfMissing', 'unset', 'inc', 'dec', 'insert'])

const SEGMENT =
  /\.?([A-Za-z_]\w*)|\[(-?\d+)\]|\[\s*_key\s*==\s*(?:"([^"\\\]]+)"|'([^'\\\]]+)')\s*\]|\[(?:"([^"\\\]]+)"|'([^'\\\]]+)')\]/y

const invalid = (message: string) => new CapabilityError('INVALID_INPUT', message)

/**
 * Only paths to one exact place are allowed. A wildcard, range or filter could match something on
 * the server that the guards did not see.
 */
const parsePath = (pathString: unknown): Path => {
  const refuse = () =>
    invalid(
      `${JSON.stringify(pathString)} is not a path that can be edited. Use a path to one place, such as "title", "seo.title", "tags[0]" or 'body[_key=="abc"].text'.`,
    )
  if (typeof pathString !== 'string' || !/^[A-Za-z_[]/.test(pathString)) throw refuse()

  const path: PathSegment[] = []
  SEGMENT.lastIndex = 0
  while (SEGMENT.lastIndex < pathString.length) {
    const start = SEGMENT.lastIndex
    const match = SEGMENT.exec(pathString)
    if (!match) throw refuse()
    const [text, name, index, key, singleQuotedKey, field, singleQuotedField] = match
    if (name && start > 0 && !text.startsWith('.')) throw refuse()

    if (index) path.push(Number(index))
    else if (key || singleQuotedKey) path.push({_key: key || singleQuotedKey})
    else path.push(name || field || singleQuotedField)
  }
  return path
}

/** Studio needs a `_key` on every object in an array, and the rules of its fields depend on it. */
const withKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => {
      const keyed = withKeys(item)
      return isRecord(keyed) && typeof keyed._key !== 'string'
        ? {...keyed, _key: randomKey(12)}
        : keyed
    })
  }
  if (!isRecord(value)) return value
  return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, withKeys(item)]))
}

/** @internal */
export const withArrayKeys = (value: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(Object.entries(value).map(([name, item]) => [name, withKeys(item)]))

const readEntries = (patch: CapabilityPatch, operator: 'set' | 'setIfMissing' | 'inc' | 'dec') => {
  const operations: unknown = patch[operator] ?? {}
  if (!isRecord(operations)) throw invalid(`"${operator}" must be an object of paths and values.`)
  return Object.entries(operations).map(([pathString, value]) => {
    if (value === undefined) throw invalid(`"${operator}" has no value for "${pathString}".`)
    return {pathString, path: parsePath(pathString), value}
  })
}

const readInsert = ({insert}: CapabilityPatch): PatchStep[] => {
  if (!insert) return []
  const positions = (['before', 'after', 'replace'] as const).filter((name) => name in insert)
  const [position] = positions
  if (positions.length !== 1 || !Array.isArray(insert.items)) {
    throw invalid('"insert" needs one of "before", "after" and "replace", and an array of "items".')
  }
  const pathString = String(Object.entries(insert).find(([name]) => name === position)?.[1])
  const path = parsePath(pathString)
  if (typeof path.at(-1) === 'string') {
    throw invalid(
      `"insert" needs the place of an array item, such as "${pathString}[-1]", not "${pathString}".`,
    )
  }
  const items = withKeys(insert.items)
  return [{type: 'insert', pathString, path, position, items: Array.isArray(items) ? items : []}]
}

const patchToSteps = (patch: CapabilityPatch): PatchStep[] => {
  if (!isRecord(patch)) throw invalid('Each patch must be an object.')
  const unknownOperator = Object.keys(patch).find((name) => !OPERATORS.has(name))
  if (unknownOperator) {
    throw invalid(`"${unknownOperator}" is not supported. Use ${[...OPERATORS].join(', ')}.`)
  }
  const {unset = []} = patch
  if (!Array.isArray(unset)) throw invalid('"unset" must be an array of paths.')

  const readValues = (type: 'set' | 'setIfMissing') =>
    readEntries(patch, type).map((entry) => ({...entry, type, value: withKeys(entry.value)}))
  const readNumbers = (type: 'inc' | 'dec') =>
    readEntries(patch, type).map((entry) => {
      if (typeof entry.value !== 'number' || !Number.isFinite(entry.value)) {
        throw invalid(`"${type}" needs a number for "${entry.pathString}".`)
      }
      return {...entry, type, value: entry.value}
    })

  return [
    ...readValues('setIfMissing'),
    ...readValues('set'),
    ...unset.map((path) => ({type: 'unset' as const, pathString: path, path: parsePath(path)})),
    ...readNumbers('inc'),
    ...readNumbers('dec'),
    ...readInsert(patch),
  ]
}

/** @internal */
export const toPatchSteps = (patches: CapabilityPatch[]): PatchStep[] => {
  if (!Array.isArray(patches)) throw invalid('The patches must be an array.')
  const steps = patches.flatMap(patchToSteps)
  if (steps.length === 0) throw invalid('There is nothing to change: the patches are empty.')
  return steps
}

/** @internal */
export const toPatchOperations = (step: PatchStep): PatchOperations => {
  const {pathString} = step
  if (step.type === 'unset') return {unset: [pathString]}
  if (step.type !== 'insert') return {[step.type]: {[pathString]: step.value}}
  const {position, items} = step
  if (position === 'before') return {insert: {before: pathString, items}}
  if (position === 'after') return {insert: {after: pathString, items}}
  return {insert: {replace: pathString, items}}
}

const getSegment = (value: unknown, segment: PathSegment): unknown => {
  if (typeof segment === 'string') return isRecord(value) ? value[segment] : undefined
  if (!Array.isArray(value)) return undefined
  if (typeof segment === 'number') return value.at(segment)
  return isKeySegment(segment)
    ? value.find((item) => isRecord(item) && item._key === segment._key)
    : undefined
}

/** The server ignores a path to an array item that is not there, and still reports success. */
const checkPath = (document: SanityDocument, {type, path, pathString}: PatchStep) => {
  let value: unknown = document
  path.forEach((segment, index) => {
    const parent = value
    value = getSegment(parent, segment)
    if (value !== undefined || typeof segment === 'string' || type === 'unset') return

    const isEmptyArrayInsert =
      type === 'insert' &&
      index === path.length - 1 &&
      Array.isArray(parent) &&
      parent.length === 0 &&
      (segment === 0 || segment === -1)
    if (isEmptyArrayInsert) return
    throw invalid(
      `"${pathString}" points to an array item that does not exist. Read the document again. If the array is missing, create it first with "setIfMissing".`,
    )
  })
  if ((type === 'inc' || type === 'dec') && typeof value !== 'number') {
    throw invalid(`"${pathString}" is not a number, so it cannot be increased or decreased.`)
  }
  return value
}

/**
 * Checks that the step can take effect on this document.
 *
 * @internal
 */
export const preparePatchStep = (document: SanityDocument, step: PatchStep): PatchStep => {
  const existing = checkPath(document, step)
  const isArrayItem = typeof step.path.at(-1) !== 'string'
  // Replacing an array item without naming its key keeps the key
  if (step.type === 'set' && isArrayItem && isRecord(step.value) && !('_key' in step.value)) {
    const _key = isRecord(existing) ? existing._key : undefined
    return {...step, value: {...step.value, _key: _key ?? randomKey(12)}}
  }
  return step
}

/** @internal */
export const applyPatchStep = (document: SanityDocument, step: PatchStep): SanityDocument => {
  const mutation = new Mutation({
    mutations: [{patch: {id: document._id, ...toPatchOperations(step)}}],
  })
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a patch keeps the system fields
  return mutation.apply(document) as SanityDocument
}
