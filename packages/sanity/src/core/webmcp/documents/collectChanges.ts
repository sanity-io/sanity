import {
  type ArraySchemaType,
  type CurrentUser,
  isArraySchemaType,
  isBlockSchemaType,
  isObjectSchemaType,
  type ObjectField,
  type ObjectSchemaType,
  type Path,
  type SanityDocument,
  type SchemaType,
} from '@sanity/types'
import {toString} from '@sanity/util/paths'
import {dequal as isEqual} from 'dequal/lite'

import {createCallbackResolver} from '../../form/store/conditional-property/createCallbackResolver'
import {ALL_FIELDS_GROUP, MAX_FIELD_DEPTH} from '../../form/store/constants'
import {type StateTree} from '../../form/store/types/state'
import {getItemType} from '../../form/store/utils/getItemType'
import {getErrorMessage} from '../../util/getErrorMessage'
import {isRecord} from '../../util/isRecord'
import {CapabilityError} from '../errors'

type User = Omit<CurrentUser, 'role'> | null

type Lock = 'hidden' | 'readOnly'

type FormRules = Partial<Record<Lock, StateTree<boolean>>>

/**
 * A value that an edit changes, or that contains one.
 *
 * @internal
 */
export interface ChangedNode {
  path: Path
  /** `undefined` when the schema has no such field or array item. */
  schemaType: SchemaType | undefined
  /** Why a person could not make this change in the form. */
  lock: Lock | null
}

interface Node {
  path: Path
  schemaType: SchemaType | undefined
  before: unknown
  after: unknown
  /** The form's rules on both sides. `null` where the array item is not there. */
  rules: {before: FormRules | null; after: FormRules | null}
  /** The parent is new, so a person would fill it in field by field. */
  isInNewValue: boolean
  isInBlock: boolean
}

const readRules = (
  document: SanityDocument,
  schemaType: ObjectSchemaType,
  currentUser: User,
): FormRules => {
  const options = {documentValue: document, currentUser, schemaType}
  try {
    return {
      hidden: createCallbackResolver({property: 'hidden'})(options),
      readOnly: createCallbackResolver({property: 'readOnly'})(options),
    }
  } catch (error) {
    throw new CapabilityError(
      'READ_ONLY_FIELD',
      `A "hidden" or "readOnly" function in the schema failed, so the Studio cannot tell which fields may be edited: ${getErrorMessage(error)}`,
    )
  }
}

const findLock = (rules: FormRules | null): Lock | null => {
  if (rules?.readOnly?.value) return 'readOnly'
  return rules?.hidden?.value ? 'hidden' : null
}

const resolveLock = ({path, rules, isInNewValue}: Node): Lock | null => {
  // The form does not evaluate rules below this level
  if (path.length >= MAX_FIELD_DEPTH) return 'hidden'
  if (!rules.before) return findLock(rules.after)
  const lock = findLock(rules.before)
  // In a new value, one field may unlock another, in any order
  return lock && isInNewValue && rules.after ? findLock(rules.after) : lock
}

const isInHiddenGroup = (
  hidden: StateTree<boolean> | undefined,
  {group = []}: ObjectField,
): boolean => {
  const isHidden = (name: string) => Boolean(hidden?.children?.[`group:${name}`]?.value)
  // Every field is also in "All fields", unless the Studio hides that group
  return isHidden(ALL_FIELDS_GROUP.name) && [group].flat().every(isHidden)
}

const getFieldRules = (
  rules: FormRules | null,
  parentType: ObjectSchemaType,
  field: ObjectField | undefined,
  name: string,
): FormRules | null => {
  if (!rules) return null
  const {hidden, readOnly} = rules
  const fieldset = parentType.fieldsets?.find(
    (candidate) => !candidate.single && candidate.fields.some((member) => member.name === name),
  )
  const isFieldsetHidden =
    fieldset && !fieldset.single && hidden?.children?.[`fieldset:${fieldset.name}`]?.value
  const isHidden = isFieldsetHidden || (field && isInHiddenGroup(hidden, field))
  return {
    hidden: isHidden ? {value: true} : hidden?.children?.[name],
    readOnly: readOnly?.children?.[name],
  }
}

const getItemRules = (rules: FormRules | null, key: string): FormRules | null =>
  rules && {hidden: rules.hidden?.children?.[key], readOnly: rules.readOnly?.children?.[key]}

const getObjectChildren = (node: Node, parentType: ObjectSchemaType): Node[] => {
  const before = isRecord(node.before) ? node.before : {}
  const after = isRecord(node.after) ? node.after : {}
  const names = new Set([...Object.keys(before), ...Object.keys(after)])
  return [...names]
    .filter((name) => !name.startsWith('_') || parentType.fields.some((f) => f.name === name))
    .map((name) => {
      const field = parentType.fields.find((candidate) => candidate.name === name)
      return {
        path: [...node.path, name],
        schemaType: field?.type,
        before: before[name],
        after: after[name],
        rules: {
          before: getFieldRules(node.rules.before, parentType, field, name),
          after: getFieldRules(node.rules.after, parentType, field, name),
        },
        isInNewValue: node.isInNewValue || node.before === undefined,
        isInBlock: node.isInBlock || isBlockSchemaType(parentType),
      }
    })
}

const getItemsByKey = (value: unknown, path: Path): Map<string, Record<string, unknown>> => {
  const items: unknown[] = Array.isArray(value) ? value : []
  if (!items.some(isRecord)) return new Map()

  const byKey = new Map(
    items.flatMap((item) =>
      isRecord(item) && typeof item._key === 'string' ? [[item._key, item] as const] : [],
    ),
  )
  if (byKey.size !== items.length) {
    throw new CapabilityError(
      'INVALID_INPUT',
      `Every item in "${toString(path)}" needs a "_key" that no other item has. If the document already lacks them, a person has to add them in the Studio.`,
    )
  }
  return byKey
}

const getArrayChildren = (node: Node, arrayType: ArraySchemaType): Node[] => {
  const before = getItemsByKey(node.before, node.path)
  const after = getItemsByKey(node.after, node.path)

  return [...new Set([...before.keys(), ...after.keys()])].flatMap((key) => {
    const [itemBefore, itemAfter] = [before.get(key), after.get(key)]
    const item = {
      path: [...node.path, {_key: key}],
      isInNewValue: node.isInNewValue,
      isInBlock: node.isInBlock,
    }
    const removed: Node = {
      ...item,
      schemaType: itemBefore && getItemType(arrayType, itemBefore),
      before: itemBefore,
      after: undefined,
      rules: {before: getItemRules(node.rules.before, key), after: null},
    }
    const added: Node = {
      ...item,
      schemaType: itemAfter && getItemType(arrayType, itemAfter),
      before: undefined,
      after: itemAfter,
      rules: {before: null, after: getItemRules(node.rules.after, key)},
    }
    if (!itemBefore) return [added]
    if (!itemAfter) return [removed]
    if (itemBefore._type !== itemAfter._type) return [removed, added]
    return [
      {
        ...added,
        before: itemBefore,
        rules: {before: removed.rules.before, after: added.rules.after},
      },
    ]
  })
}

const getChildren = (node: Node): Node[] => {
  if (isArraySchemaType(node.schemaType)) return getArrayChildren(node, node.schemaType)
  if (isObjectSchemaType(node.schemaType)) return getObjectChildren(node, node.schemaType)
  return []
}

const walk = (node: Node): ChangedNode[] => {
  if (isEqual(node.before, node.after)) return []

  const {path, schemaType, after, isInBlock} = node
  const isUnknown = !schemaType && !isInBlock && after !== undefined
  if (isUnknown) {
    throw new CapabilityError(
      'INVALID_INPUT',
      `The schema has nothing at "${toString(path)}" that takes this value. Check the field name, and "_type" for an array item.`,
    )
  }
  return [{path, schemaType, lock: resolveLock(node)}, ...getChildren(node).flatMap(walk)]
}

/** @internal */
export interface CollectChangesOptions {
  before: SanityDocument
  after: SanityDocument
  schemaType: ObjectSchemaType
  currentUser: User
  /** The document does not exist yet, so its fields can unlock each other. */
  isNewDocument?: boolean
}

/**
 * Every value that differs, from the document down, with the rule that locks it in the form. The
 * rules are the form's own. A field that did not change is not listed, also when a parent did.
 *
 * @internal
 */
export const collectChanges = ({
  before,
  after,
  schemaType,
  currentUser,
  isNewDocument = false,
}: CollectChangesOptions): ChangedNode[] =>
  walk({
    path: [],
    schemaType,
    before,
    after,
    rules: {
      before: readRules(before, schemaType, currentUser),
      after: readRules(after, schemaType, currentUser),
    },
    isInNewValue: isNewDocument,
    isInBlock: false,
  })
