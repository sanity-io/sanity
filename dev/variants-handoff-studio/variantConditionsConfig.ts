import {type VariantTypeConfig, type VariantTypesConfig} from 'sanity'

import {LOCALE_DEFINITIONS_GROQ} from './plugins/localization/plan'

/**
 * The review studio's configured conditions: the dropdown picker in the variant definition dialog
 * offers these keys and values instead of free text.
 *
 * The list is read from the definitions already in the dataset, so every stored condition is on it
 * (none shows as a mismatch), and the picker offers the same choices the free-text suggestions did.
 * A real studio would list its dimensions here by hand, or read them from its own source of truth.
 */
const DIMENSION_DETAILS: Record<string, {title: string; description: string}> = {
  age: {title: 'Age', description: 'The age group of the reader'},
  audience: {title: 'Audience', description: 'Who the content is for'},
  country: {title: 'Country', description: 'Where the reader is'},
  gender: {title: 'Gender', description: 'The gender the reader gave'},
  locale: {title: 'Locale', description: 'Language and region'},
  market: {title: 'Market', description: 'The market the content is sold in'},
}

const DEFINITIONS_QUERY = `*[_type == "system.variant" && _id in path("_.variants.*")].conditions`

type StoredConditions = {name?: unknown; value?: unknown}[] | Record<string, unknown> | null

function capitalize(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1)
}

type ConditionsFunction = Extract<
  NonNullable<VariantTypeConfig['conditions']>,
  (...args: never[]) => unknown
>

const reviewConditions: ConditionsFunction = async ({getClient}) => {
  const client = getClient({apiVersion: '2025-02-19'})
  const stored = await client.fetch<StoredConditions[]>(DEFINITIONS_QUERY, {}, {perspective: 'raw'})
  const values = new Map<string, Set<string>>()
  const add = (name: unknown, value: unknown) => {
    if (typeof name !== 'string' || typeof value !== 'string') return
    const set = values.get(name) ?? new Set<string>()
    set.add(value)
    values.set(name, set)
  }
  for (const conditions of stored) {
    if (Array.isArray(conditions)) {
      for (const condition of conditions) add(condition.name, condition.value)
    } else if (conditions) {
      // Definitions not migrated yet store their conditions as an object
      for (const [name, value] of Object.entries(conditions)) add(name, value)
    }
  }
  return [...values.entries()]
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([name, set]) => ({
      name,
      title: DIMENSION_DETAILS[name]?.title ?? capitalize(name),
      description: DIMENSION_DETAILS[name]?.description,
      values: [...set].toSorted((a, b) => a.localeCompare(b)),
    }))
}

export const reviewVariantTypes: VariantTypesConfig = {variant: {conditions: reviewConditions}}

/**
 * Tooling studio, Growth workspace: Growth has Localization but no Personalization, so the definition dialog
 * offers the locale dimension only (guardrail G6: no new non-locale definitions without Personalization).
 */
export function localeVariantTypes(options: {maxLocales?: number} = {}): VariantTypesConfig {
  return {
    variant: {
      conditions: async (context) => {
        const locales = (await reviewConditions(context)).filter(
          (condition) => condition.name === 'locale',
        )
        if (options.maxLocales === undefined) return locales
        // UI-ONLY CAP for the plan without the Locale add-on: the dialog offers the oldest locales up to the cap, and
        // none beyond it. This is not the guardrail. Real enforcement is server-side (Content Lake), so never read
        // this as the limit.
        const client = context.getClient({apiVersion: '2025-02-19'})
        const byAge = await client.fetch<{locale: string}[]>(
          LOCALE_DEFINITIONS_GROQ,
          {},
          {perspective: 'raw'},
        )
        const kept = new Set(byAge.slice(0, options.maxLocales).map((d) => d.locale))
        return locales.map((condition) => ({
          ...condition,
          values: condition.values?.filter((value) =>
            kept.has(typeof value === 'string' ? value : value.value),
          ),
        }))
      },
    },
  }
}

/** Growth with the Locale add-on: locale only, no cap. */
export const growthVariantTypes: VariantTypesConfig = localeVariantTypes()

/**
 * Multi-dimension (typed definitions, decided 17 Sep; Figma TbGkX3 D · Many dimensions O2, V1.7 Dimensions):
 * each dimension is a variant TYPE that owns its condition keys. A definition belongs to one type; two definitions of
 * the same type never compose, definitions of different types always do. Core draws one navbar menu per type (#14884).
 * Keys a dimension owns, in the order the tools name a set (contract DIMENSION_ORDER).
 */
export const DIMENSIONS: {key: string; label: string; description: string; keys: string[]}[] = [
  {key: 'locale', label: 'Locale', description: 'Language and region', keys: ['locale']},
  {
    key: 'market',
    label: 'Market',
    description: 'Where it is sold and shipped',
    keys: ['market', 'country'],
  },
  {
    key: 'campaign',
    label: 'Campaign',
    description: 'A season or promotion, timed by its release',
    keys: ['campaign'],
  },
  {
    key: 'audience',
    label: 'Audience',
    description: 'Who the reader is',
    keys: ['audience', 'segment', 'tier', 'plan', 'region', 'visit', 'age', 'gender'],
  },
  {
    key: 'experiment',
    label: 'Test arm',
    description: 'One arm of a running test',
    keys: ['experiment'],
  },
]

/**
 * Enterprise: every dimension that has stored keys, each offering only its own keys. Core refuses a type with no
 * conditions, so a dimension whose definitions exist only in the mock (Test arm, until the reseed) is left out.
 */
export const toolingDimensionTypes: VariantTypesConfig = async (context) => {
  const all = await reviewConditions({...context, type: 'variant'})
  return Object.fromEntries(
    DIMENSIONS.flatMap((d) => {
      const conditions = all.filter((c) => d.keys.includes(c.name))
      return conditions.length
        ? [
            [
              d.key,
              {label: d.label, description: d.description, conditions} satisfies VariantTypeConfig,
            ],
          ]
        : []
    }),
  )
}
