// The field-level scenario: one Nordic Books title, its base and eight variants, each chosen so
// one field state shows on load. Shared by seed.mts (the documents) and the prototype's mock lake
// (the sync data the Content Lake does not store yet). Pure data.

export const BASE_ID = 'fl-salt-and-ember'

type Block = {
  _type: 'block'
  _key: string
  style: 'normal'
  markDefs: []
  children: {_type: 'span'; _key: string; text: string; marks: []}[]
}
const block = (key: string, text: string): Block => ({
  _type: 'block',
  _key: key,
  style: 'normal',
  markDefs: [],
  children: [{_type: 'span', _key: `${key}s`, text, marks: []}],
})

/** The base, as published. */
export const BASE = {
  _id: BASE_ID,
  _type: 'book',
  title: 'Salt & Ember',
  subtitle: 'By Tove Nilsen · 2019',
  blurb: 'Coastal cooking over open fire, from smoked herring to burnt honey cake.',
  body: [
    block(
      'b1',
      'Tove Nilsen cooks the way her grandmother did on the islands: with driftwood, salt and patience.',
    ),
    block('b2', 'Forty recipes follow the year from the first herring to the last apples.'),
    block('b3', 'Each chapter ends with a fire you can build on any beach.'),
  ],
  highlights: ['80 recipes', 'Fire-cooking primer', 'Seasonal menus'],
  price: 349,
  promo: 'Free shipping over 300 kr.',
  badge: 'New edition',
  cta: 'Buy the book',
  legal: 'Prices include VAT. Offer ends 31 December.',
}

/** The base's unpublished draft: a new price that every synced variant gets on publish. */
export const BASE_DRAFT = {...BASE, _id: `drafts.${BASE_ID}`, price: 299}

export interface ScenarioVariant {
  /** The variant definition's id, without the `_.variants.` prefix. */
  id: string
  title: string
  conditions: Record<string, string>
  priority: number
  /** Fields that differ from the base. */
  values: Partial<typeof BASE>
  /** Fields whose base changed after the variant got its own value: the base value back then. */
  baseBefore?: Partial<typeof BASE>
  /** Fields edited while the base draft's change was on its way: a conflict. */
  conflicts?: (keyof typeof BASE)[]
  /** The state this variant is there to show. */
  shows: string
}

export const VARIANTS: ScenarioVariant[] = [
  {
    id: 'fl-loc-nb',
    title: 'Norwegian',
    conditions: {locale: 'nb-NO'},
    priority: 10,
    values: {
      title: 'Salt og glør',
      blurb: 'Kystmat over åpen ild, fra røkt sild til brent honningkake.',
      cta: 'Kjøp boka',
    },
    shows: 'Translated fields Changed; Body Needs value (a locale rule)',
  },
  {
    id: 'fl-loc-sv',
    title: 'Swedish',
    conditions: {locale: 'sv-SE'},
    priority: 10,
    values: {title: 'Salt och glöd', cta: 'Köp boken'},
    shows: 'Title Changed; Blurb and Body Need value',
  },
  {
    id: 'fl-loc-de',
    title: 'German',
    conditions: {locale: 'de-DE'},
    priority: 10,
    values: {},
    shows: 'A new locale: every translated field Needs value',
  },
  {
    id: 'fl-aud-members',
    title: 'Members',
    conditions: {audience: 'members'},
    priority: 20,
    values: {promo: 'Members save 20% this month.', price: 279, badge: ''},
    conflicts: ['price'],
    shows:
      'Promo Changed; Price Conflict (the base draft drops it too); Badge Empty on purpose; Legal Locked',
  },
  {
    id: 'fl-aud-students',
    title: 'Students',
    conditions: {audience: 'students'},
    priority: 20,
    values: {badge: 'Student pick', promo: 'Free shipping for students.'},
    baseBefore: {promo: 'Free shipping over 250 kr.'},
    shows: 'Promo Base changed (the base raised the threshold since)',
  },
  {
    id: 'fl-aud-returning',
    title: 'Returning readers',
    conditions: {audience: 'returning'},
    priority: 20,
    values: {},
    shows: 'All synced: quiet; Price Syncs on publish',
  },
  {
    id: 'fl-aud-musicians',
    title: 'Musicians',
    conditions: {audience: 'musicians'},
    priority: 20,
    values: {
      body: [
        BASE.body[0],
        block(
          'b2',
          'Forty recipes follow the touring year, from the first gig to the last encore.',
        ),
        BASE.body[2],
      ],
    },
    shows: 'Variation inside a field: only block 2 of Body differs',
  },
  {
    id: 'fl-sv-members',
    title: 'Swedish members',
    conditions: {locale: 'sv-SE', audience: 'members'},
    priority: 30,
    values: {title: 'Salt och glöd', promo: 'Medlemmar sparar 20 %.', cta: 'Köp boken'},
    shows: 'Two dimensions: copied from Swedish and Members',
  },
]

/** The base owner's rules, seeded into the mock lake. */
export const POLICY = [
  {path: 'legal', rule: 'lock' as const, scope: {kind: 'all' as const}},
  {
    path: 'title',
    rule: 'needsValue' as const,
    scope: {kind: 'dimension' as const, dimension: 'locale'},
  },
  {
    path: 'blurb',
    rule: 'needsValue' as const,
    scope: {kind: 'dimension' as const, dimension: 'locale'},
  },
  {
    path: 'body',
    rule: 'needsValue' as const,
    scope: {kind: 'dimension' as const, dimension: 'locale'},
  },
  {
    path: 'cta',
    rule: 'needsValue' as const,
    scope: {kind: 'dimension' as const, dimension: 'locale'},
  },
]
