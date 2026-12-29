import {type DocumentActionComponent} from '../../config/document/actions'
import {type BuiltinActionName} from '../types'

/** @internal */
export type OriginalActions = Record<BuiltinActionName, DocumentActionComponent>

/**
 * Tells the runtime which components are the built-in actions. A Studio that wraps, replaces or
 * removes one has its own policy, so the headless version of that action must not be offered. Does
 * nothing yet.
 *
 * @internal
 */
export const registerOriginalActions = (_actions: OriginalActions): void => {}

/**
 * The name of a built-in action, `undefined` for every other component. Knows none yet.
 *
 * @internal
 */
export const getOriginalActionName = (
  _action: DocumentActionComponent,
): BuiltinActionName | undefined => undefined
