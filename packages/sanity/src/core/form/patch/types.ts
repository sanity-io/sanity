import {type Path} from '@sanity/types'

/**
 * Base interface for every form patch.
 * Create patches with helpers such as {@link set} and {@link unset}.
 *
 * @public
 */
export interface FormPatchBase {
  /**
   * A property used to identify this as a Sanity patch type, eg "set", "unset", "insert", etc.
   * This allows us to potentially introduce new patch types in the future without breaking
   * existing code. This is an internal property/implementation detail and should not be used by
   * consumers.
   *
   * @internal
   */
  patchType: symbol
}

/**
 * A JSON-compatible value in a form patch: a number, string, boolean, object or array.
 *
 * @public
 */
export type FormPatchJSONValue =
  | number
  | string
  | boolean
  | {[key: string]: FormPatchJSONValue}
  | FormPatchJSONValue[]

/**
 * Where a form patch came from, such as `local` for a change made in this Studio session or
 * `remote` for a change made elsewhere.
 *
 * @public
 */
export type FormPatchOrigin = 'remote' | 'local' | 'internal'

/**
 * A form patch that sets a value at a path. Create one with {@link set}.
 *
 * @public
 */
export interface FormSetPatch extends FormPatchBase {
  path: Path
  type: 'set'
  origin?: FormPatchOrigin
  value: FormPatchJSONValue
}

/**
 * A form patch that increments a number at a path. Create one with {@link inc}.
 *
 * @public
 */
export interface FormIncPatch extends FormPatchBase {
  path: Path
  type: 'inc'
  origin?: FormPatchOrigin
  value: FormPatchJSONValue
}

/**
 * A form patch that decrements a number at a path. Create one with {@link dec}.
 *
 * @public
 */
export interface FormDecPatch extends FormPatchBase {
  path: Path
  type: 'dec'
  origin?: FormPatchOrigin
  value: FormPatchJSONValue
}

/**
 * A form patch that sets a value at a path only when nothing is there yet.
 * Create one with {@link setIfMissing}.
 *
 * @public
 */
export interface FormSetIfMissingPatch extends FormPatchBase {
  path: Path
  origin?: FormPatchOrigin
  type: 'setIfMissing'
  value: FormPatchJSONValue
}

/**
 * A form patch that removes the value at a path. Create one with {@link unset}.
 *
 * @public
 */
export interface FormUnsetPatch extends FormPatchBase {
  path: Path
  origin?: FormPatchOrigin
  type: 'unset'
}

/**
 * Where an insert patch adds its items, relative to the array item at its path.
 *
 * @public
 */
export type FormInsertPatchPosition = 'before' | 'after'

/**
 * A form patch that inserts items into an array. Create one with {@link insert}.
 *
 * @public
 */
export interface FormInsertPatch extends FormPatchBase {
  path: Path
  origin?: FormPatchOrigin
  type: 'insert'
  position: FormInsertPatchPosition
  items: FormPatchJSONValue[]
}

/**
 * A form patch that applies a diff-match-patch string to a text value at a path.
 * Create one with {@link diffMatchPatch}.
 *
 * @public
 */
export interface FormDiffMatchPatch extends FormPatchBase {
  path: Path
  type: 'diffMatchPatch'
  origin?: FormPatchOrigin
  value: string
}

/**
 * Any patch an input can pass to its `onChange` callback.
 *
 * @public
 */
export type FormPatch =
  | FormSetPatch
  | FormSetIfMissingPatch
  | FormUnsetPatch
  | FormInsertPatch
  | FormDiffMatchPatch
  | FormIncPatch
  | FormDecPatch

/**
 * One form patch or an array of them, as accepted by {@link PatchEvent}.
 *
 * @public
 */
export type PatchArg = FormPatch | FormPatch[]
