import {type CurrentUser, type ObjectSchemaType, type SanityDocument} from '@sanity/types'
import {toString} from '@sanity/util/paths'
import {dequal as isEqual} from 'dequal/lite'

import {CapabilityError} from '../errors'
import {type CapabilityEditOptions, type CapabilityPatch} from '../types'
import {type ChangedNode, collectChanges} from './collectChanges'
import {applyPatchStep, type PatchStep, preparePatchStep, toPatchSteps} from './patchSteps'

/** @internal */
export interface EditPlan {
  /** What to send, in this order. */
  steps: PatchStep[]
  /** Whether the document would differ from what it is now. */
  hasChanges: boolean
  /** What would change, for further checks. Empty with `ignoreReadOnly`. */
  changes: ChangedNode[]
}

/** @internal */
export interface PlanEditOptions extends CapabilityEditOptions {
  document: SanityDocument
  schemaType: ObjectSchemaType
  currentUser: Omit<CurrentUser, 'role'> | null
  patches: CapabilityPatch[]
}

/**
 * Refuses a change that a person could not make in the form.
 *
 * @internal
 */
export const assertFormAllows = (changes: ChangedNode[]): void => {
  const locked = changes.find(({lock}) => lock)
  if (!locked) return
  const what = locked.path.length > 0 ? `"${toString(locked.path)}"` : 'The document'
  throw new CapabilityError(
    'READ_ONLY_FIELD',
    `${what} is ${locked.lock === 'hidden' ? 'hidden' : 'read-only'} for this user in the Studio's form. Leave it as it is, also inside a larger value, and change only other fields.`,
  )
}

/** @internal */
export const assertNoSystemField = (names: unknown[]): void => {
  const systemField = names.find((name) => String(name).startsWith('_'))
  if (systemField === undefined) return
  throw new CapabilityError('INVALID_INPUT', `"${systemField}" is set by Sanity. Leave it out.`)
}

/**
 * Applies the patches one path at a time, as a person would fill in the form, and checks each one
 * against the document as the one before left it.
 *
 * @internal
 */
export const planEdit = ({
  document,
  schemaType,
  currentUser,
  patches,
  ignoreReadOnly = false,
}: PlanEditOptions): EditPlan => {
  const plan = toPatchSteps(patches).reduce<
    Pick<EditPlan, 'steps' | 'changes'> & {document: SanityDocument}
  >(
    (previous, unpreparedStep) => {
      assertNoSystemField([unpreparedStep.path[0]])
      const step = preparePatchStep(previous.document, unpreparedStep)
      const after = applyPatchStep(previous.document, step)
      const changes = ignoreReadOnly
        ? []
        : collectChanges({before: previous.document, after, schemaType, currentUser})
      assertFormAllows(changes)
      return {
        document: after,
        steps: [...previous.steps, step],
        changes: [...previous.changes, ...changes],
      }
    },
    {document, steps: [], changes: []},
  )
  return {
    steps: plan.steps,
    changes: plan.changes,
    hasChanges: !isEqual(document, plan.document),
  }
}
