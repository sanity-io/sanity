import {type StoredSystemVariant, type SystemVariant, type VariantCondition} from '../types'

function hasArrayConditions(
  variant: StoredSystemVariant,
): variant is StoredSystemVariant & {conditions: VariantCondition[]} {
  return Array.isArray(variant.conditions)
}

/**
 * Converts a definition whose `conditions` are still in the legacy object shape into the array
 * shape the Studio works with, and flags it as needing migration. Content Lake validates
 * `conditions`, so a definition already in the array shape is returned as is.
 *
 * Legacy entries are keyed by their condition name rather than a random key: the store refetches
 * on every change, and stable keys keep each refetch equal to the previous one.
 *
 * @internal
 */
export function normalizeStoredVariant(variant: StoredSystemVariant): SystemVariant {
  if (hasArrayConditions(variant)) {
    return variant
  }

  return {
    ...variant,
    conditions: Object.entries(variant.conditions).map(([condition, value]) => ({
      _key: condition,
      condition,
      value,
    })),
    needsMigration: true,
  }
}
