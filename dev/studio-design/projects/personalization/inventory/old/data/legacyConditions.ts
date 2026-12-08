/**
 * Main now stores a definition's conditions as a keyed list (`[{_key, name, value}]`, sanity#16464),
 * while this studio was built when they were an object (`{audience: 'members'}`) and reads them with
 * `Object.entries` in about 25 places. Definitions made by newer studios share the `variants-2-0`
 * dataset, so every load point turns a list back into the object shape this studio expects.
 */
type ConditionItem = {name?: unknown; value?: unknown}

export function toConditionsObject(conditions: unknown): Record<string, string> {
  if (Array.isArray(conditions)) {
    const out: Record<string, string> = {}
    for (const item of conditions as ConditionItem[]) {
      if (typeof item?.name === 'string' && typeof item.value === 'string')
        out[item.name] = item.value
    }
    return out
  }
  return (conditions && typeof conditions === 'object' ? conditions : {}) as Record<string, string>
}

/** The definitions with their conditions in the object shape. */
export function withObjectConditions<T extends {conditions?: unknown}>(
  definitions: T[] | null | undefined,
): T[] {
  return (definitions ?? []).map((d) => ({...d, conditions: toConditionsObject(d.conditions)}))
}
