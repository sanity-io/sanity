import {isRecord} from '../../util/isRecord'

const ASSET_ID = /^(image|file)-/

function weakenReference(reference: Record<string, unknown>): Record<string, unknown> {
  const {_strengthenOnPublish, ...rest} = reference
  if (rest._weak === true && _strengthenOnPublish === undefined) return reference
  return {...rest, _weak: true}
}

function isAssetOfMedia(parent: Record<string, unknown>, key: string, value: unknown): boolean {
  return (
    key === 'asset' &&
    // Images and files store the name of their type, which can be a custom one. An inline object
    // stores none, so its `asset` is an ordinary reference field.
    typeof parent._type === 'string' &&
    isRecord(value) &&
    typeof value._ref === 'string' &&
    ASSET_ID.test(value._ref)
  )
}

function weakenEntries(value: Record<string, unknown>): Record<string, unknown> {
  const next = Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [
      key,
      isAssetOfMedia(value, key, entry) ? entry : weakenReferences(entry),
    ]),
  )
  return Object.keys(value).every((key) => next[key] === value[key]) ? value : next
}

/**
 * Makes every reference in release metadata weak, so a release never stops the document it points
 * at from being deleted. `_strengthenOnPublish`, which the reference input adds for a document that
 * isn't published yet, is removed because a release never turns its references strong.
 *
 * Reads the value and not the schema, so it covers fields the workspace doesn't configure. An image
 * or file keeps its hold on the asset it uses.
 */
export function weakenReferences(value: unknown): unknown {
  if (Array.isArray(value)) {
    const next = value.map(weakenReferences)
    return next.every((item, index) => item === value[index]) ? value : next
  }
  if (!isRecord(value)) return value
  return typeof value._ref === 'string' ? weakenReference(value) : weakenEntries(value)
}
