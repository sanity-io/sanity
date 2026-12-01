import {type Path, type PathSegment} from '@sanity/types'

import {
  type FormDecPatch,
  type FormDiffMatchPatch,
  type FormIncPatch,
  type FormInsertPatch,
  type FormInsertPatchPosition,
  type FormSetIfMissingPatch,
  type FormSetPatch,
  type FormUnsetPatch,
} from './types'

/** @internal */
export const SANITY_PATCH_TYPE = Symbol.for('sanity.patch')

/**
 * Creates a patch that sets `value` at `path` only when nothing is there yet.
 * Use it before patching inside an object or array that might not exist.
 *
 * @public
 */
export function setIfMissing(value: any, path: Path = []): FormSetIfMissingPatch {
  return {
    patchType: SANITY_PATCH_TYPE,
    type: 'setIfMissing',
    path,
    value,
  }
}

/**
 * Creates a patch that inserts `items` into an array, `before` or `after` the item at `path`.
 *
 * @public
 */
export function insert(
  items: any[],
  position: FormInsertPatchPosition,
  path: Path = [],
): FormInsertPatch {
  return {
    patchType: SANITY_PATCH_TYPE,
    type: 'insert',
    path,
    position,
    items,
  }
}

/**
 * Creates a patch that sets `value` at `path`, replacing what is there.
 * Pass it to an input's `onChange` to change the input's value.
 *
 * @public
 */
export function set(value: any, path: Path = []): FormSetPatch {
  return {patchType: SANITY_PATCH_TYPE, type: 'set', path, value}
}

/**
 * Creates a patch that removes the value at `path`.
 * Pass it to an input's `onChange` to clear the input's value.
 *
 * @public
 */
export function unset(path: Path = []): FormUnsetPatch {
  return {patchType: SANITY_PATCH_TYPE, type: 'unset', path}
}

/**
 * Creates a patch that applies a diff-match-patch string to the text value at `path`.
 *
 * @public
 */
export function diffMatchPatch(value: string, path: Path = []): FormDiffMatchPatch {
  return {patchType: SANITY_PATCH_TYPE, type: 'diffMatchPatch', path, value}
}

/**
 * Creates a patch that increments the number at `path` by `amount`, which defaults to 1.
 *
 * @public
 */
export function inc(amount = 1, path: Path = []): FormIncPatch {
  return {patchType: SANITY_PATCH_TYPE, type: 'inc', path, value: amount}
}

/**
 * Creates a patch that decrements the number at `path` by `amount`, which defaults to 1.
 *
 * @public
 */
export function dec(amount = 1, path: Path = []): FormDecPatch {
  return {patchType: SANITY_PATCH_TYPE, type: 'dec', path, value: amount}
}

/** @internal */
export function prefixPath<T extends {path: Path}>(patch: T, segment: PathSegment): T {
  return {
    ...patch,
    path: [segment, ...patch.path],
  }
}
