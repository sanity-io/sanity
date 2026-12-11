import * as matrix from '../../../seed/mv-matrix'
import {CLOCK_START} from '../clock'
// Releases mock: fixtures per workspace. The books are the review studio's Nordic Books (seed/nordic-books.json);
// the variant ids are the seed's definitions (seed/seed.mts) where they exist. `mockOnly` marks the few that do not.
// The shared clock starts at MOCK_NOW, so every scenario below is in a useful state on first load.
import {
  conditionsOf,
  defineVariant,
  keyOf,
  type LaneEntry,
  type Release,
  type VariantDefinition,
} from './contract'

/** Where the shared clock starts (../clock.ts). */
export const MOCK_NOW = CLOCK_START

export type Workspace = 'growth' | 'enterprise'

const BOOKS: [group: string, title: string][] = [
  ['book-lighthouse', "The Lighthouse Keeper's Almanac"],
  ['book-salt', 'Salt & Ember'],
  ['book-field-guide', 'A Field Guide to Small Hours'],
  ['book-rail', 'Notes from the Northern Rail'],
  ['book-cartographer', 'The Quiet Cartographer'],
  ['book-harvest', 'Harvest Moon Cookbook'],
  ['book-tidewater', 'Tidewater'],
  ['book-gardener', 'Letters to a Young Gardener'],
  ['book-winterhold', 'Winterhold'],
  ['book-glass', 'Glass Houses'],
]

const LOCALES: VariantDefinition[] = [
  defineVariant({
    id: 'loc-en-gb',
    title: 'en-GB',
    dimension: 'locale',
    value: 'en-GB',
    priority: 100,
  }),
  defineVariant({
    id: 'loc-de-de',
    title: 'de-DE',
    dimension: 'locale',
    value: 'de-DE',
    priority: 100,
  }),
  defineVariant({
    id: 'loc-fr-fr',
    title: 'fr-FR',
    dimension: 'locale',
    value: 'fr-FR',
    priority: 100,
  }),
]

/**
 * FUSE (Faheem, 11 Dec): campaign is a release type, not a dimension. Kim's matrix still names `cmp-*` definitions
 * until the reseed; a version that carries one is read here as a version held inside that campaign release.
 */
const CAMPAIGN_RELEASE: Record<string, string> = {
  'cmp-black-friday': '_.releases.rBlackFriday26',
  'cmp-halloween': '_.releases.rHalloween',
  'cmp-winter-gifts': '_.releases.rWinterGifts',
}
const isCampaignDef = (id: string) => id.startsWith('cmp-')
/** The matrix names releases by short id (`rWinterGifts`). A campaign release holds the versions put in it. */
const CAMPAIGN_IDS = new Set(Object.values(CAMPAIGN_RELEASE))
const heldIn = (release: string | undefined) =>
  release && CAMPAIGN_IDS.has(`_.releases.${release}`) ? `_.releases.${release}` : undefined

/** Enterprise only: audiences (Personalization) and test arms. Arms use the `experiment` dimension. */
const ENTERPRISE_ONLY: VariantDefinition[] = [
  defineVariant({
    id: 'aud-loyal-customers',
    title: 'Loyal customers',
    dimension: 'audience',
    value: 'loyal-customers',
    priority: 20,
  }),
  defineVariant({
    id: 'aud-students',
    title: 'Students',
    dimension: 'audience',
    value: 'students',
    priority: 20,
  }),
  defineVariant({
    id: 'exp-blurb-a',
    title: 'Blurb test · A',
    dimension: 'experiment',
    value: 'blurb-a',
    priority: 50,
    mockOnly: true,
  }),
  defineVariant({
    id: 'exp-blurb-b',
    title: 'Blurb test · B',
    dimension: 'experiment',
    value: 'blurb-b',
    priority: 50,
    mockOnly: true,
  }),
  defineVariant({
    id: 'exp-cta-a',
    title: 'Button test · A',
    dimension: 'experiment',
    value: 'cta-a',
    priority: 50,
    mockOnly: true,
  }),
]

/** Growth after Kim's reseed (10 Dec, RESEED-DELETION-LIST-growth.md): five locales and nothing else. */
const GROWTH_EXTRA_LOCALES: VariantDefinition[] = [
  defineVariant({
    id: 'loc-da-dk',
    title: 'da-DK',
    dimension: 'locale',
    value: 'da-DK',
    priority: 100,
  }),
  defineVariant({
    id: 'loc-de-at',
    title: 'de-AT',
    dimension: 'locale',
    value: 'de-AT',
    priority: 100,
  }),
]

/** Kim's multi-variant matrix (seed/mv-matrix.ts) is the source for definitions it holds; the rest stay here. */
const fromMatrix = (ws: Workspace): VariantDefinition[] =>
  matrix.definitionsFor(ws).map((d) =>
    defineVariant({
      id: d.id,
      title: d.title,
      dimension: d.dimension,
      value: d.value,
      priority: d.priority,
      ...(d.mockOnly ? {mockOnly: true} : {}),
      ...(d.iso ? {iso: d.iso} : {}),
      ...(d.members ? {members: d.members} : {}),
    }),
  )

export function definitionsFor(ws: Workspace): VariantDefinition[] {
  const local =
    ws === 'growth' ? [...LOCALES, ...GROWTH_EXTRA_LOCALES] : [...LOCALES, ...ENTERPRISE_ONLY]
  const shared = fromMatrix(ws).filter((d) => d.dimension !== 'campaign')
  return [...shared, ...local.filter((d) => !shared.some((m) => m.id === d.id))]
}

type LaneSpec = Partial<
  Omit<LaneEntry, 'group' | 'title' | 'schemaType' | 'lane' | 'definitions' | 'conditions'>
>

/** One version of a book: Default (`[]`) or a SET of definitions (multi-variant, MV). */
function lane(bookIndex: number, defs: VariantDefinition[], spec: LaneSpec = {}): LaneEntry {
  const [group, title] = BOOKS[bookIndex]
  const ids = defs.map((d) => d.id).sort()
  return {
    group,
    title,
    schemaType: 'book',
    lane: keyOf(ids),
    definitions: ids,
    conditions: conditionsOf(ids, defs),
    hasPublished: true,
    hasDraft: false,
    validation: 'ok',
    ...(defs.some((d) => d.mockOnly) ? {mockOnly: true} : {}),
    ...spec,
  }
}

const byId = (ws: Workspace, id: string) => {
  const d = definitionsFor(ws).find((x) => x.id === id)
  if (!d) throw new Error(`fixture: no definition ${id} in ${ws}`)
  return d
}

export function indexFor(ws: Workspace): LaneEntry[] {
  const d = (id: string) => byId(ws, id)
  const out: LaneEntry[] = BOOKS.map((_, i) =>
    lane(i, [], {hasDraft: i % 3 === 0, stage: i % 3 === 0 ? 'Approved' : undefined}),
  )
  // Locale lanes. de-DE drafts are waiting for the January launch; one fails validation, one is still in review.
  for (const i of [0, 1, 2, 3])
    out.push(
      lane(i, [d('loc-de-de')], {
        hasPublished: false,
        hasDraft: true,
        stage: 'Approved',
        validation: i === 2 ? 'error' : 'ok',
      }),
    )
  for (const i of [0, 1])
    out.push(
      lane(i, [d('loc-fr-fr')], {
        hasPublished: false,
        hasDraft: true,
        stage: i === 1 ? 'In review' : 'Approved',
      }),
    )
  for (const i of [0, 1, 2]) out.push(lane(i, [d('loc-en-gb')]))
  if (ws === 'growth') {
    // da-DK: two published versions; de-AT has none yet (as in tooling-growth after the reseed).
    for (const i of [0, 1]) out.push(lane(i, [d('loc-da-dk')]))
    return out
  }
  // FUSE: campaign content is held inside the campaign release (Enterprise only). It never publishes.
  const held = (i: number, release: string, defs: VariantDefinition[] = []) =>
    lane(i, defs, {release, hasPublished: false, hasDraft: true})
  for (const i of [0, 5, 8]) out.push(held(i, CAMPAIGN_RELEASE['cmp-black-friday']))
  for (const i of [0, 6]) out.push(held(i, CAMPAIGN_RELEASE['cmp-halloween']))
  for (const i of [0, 3, 5, 8, 9]) out.push(held(i, CAMPAIGN_RELEASE['cmp-winter-gifts']))
  if (ws === 'enterprise') {
    for (const i of [0, 5, 8]) out.push(lane(i, [d('aud-loyal-customers')]))
    out.push(lane(8, [d('aud-students')]))
    for (const i of [0, 1]) out.push(lane(i, [d('exp-blurb-a')]), lane(i, [d('exp-blurb-b')]))
    out.push(lane(5, [d('exp-cta-a')]))
    // A Loyal version inside Winter gifts on the first book: loyal readers get it while the campaign is live.
    out.push(held(0, CAMPAIGN_RELEASE['cmp-winter-gifts'], [d('aud-loyal-customers')]))
  }
  // Multi-variant versions from Kim's matrix (C1 to C11): they replace a hand-made lane with the same key.
  for (const v of matrix.seededVersions(ws)) {
    const book = BOOKS.findIndex(([group]) => group === v.book)
    if (book === -1) throw new Error(`fixture: matrix book ${v.book} is not in BOOKS`)
    const state = matrix.laneStateOf(v)
    const campaign = v.set.find(isCampaignDef)
    const rest = v.set.filter((id) => !isCampaignDef(id)).map((id) => d(id))
    const validation = state.validation === 'error' ? ('error' as const) : ('ok' as const)
    // FUSE: Kim's fused matrix puts a version in a campaign release (`held(r)`), with no campaign in its set.
    const holder = heldIn(state.release)
    const entry = holder
      ? lane(book, rest, {release: holder, hasPublished: false, hasDraft: true, validation})
      : campaign
        ? // FUSE: a matrix version with a campaign is held inside that campaign release, without the campaign.
          lane(book, rest, {
            release: CAMPAIGN_RELEASE[campaign],
            hasPublished: false,
            hasDraft: true,
            validation,
          })
        : lane(book, rest, {
            hasPublished: state.hasPublished,
            // An unpublished version inside a release has content prepared, so it counts as a draft here.
            hasDraft: state.hasDraft || (state.release !== undefined && !state.hasPublished),
            validation,
          })
    const at = out.findIndex(
      (e) => e.group === entry.group && e.lane === entry.lane && e.release === entry.release,
    )
    if (at === -1) out.push(entry)
    else out[at] = entry
  }
  return out
}

const team = (name: string) => ({
  kind: 'team' as const,
  id: name.toLowerCase().replace(/\W+/g, '-'),
  name,
})
const sys = {kind: 'system' as const, id: 'seed'}
const user = (id: string) => ({kind: 'user' as const, id})

/** Releases every workspace has: a locale launch, a campaign for everyone, a recurring one, and an old-model release. */
function shared(): Release[] {
  return [
    {
      _id: '_.releases.rGermanLaunch',
      model: 'object',
      state: 'planning',
      metadata: {
        title: 'German launch',
        description: 'The first four books in German, published together.',
        releaseKind: 'bundle',
        behaviour: 'publishNow',
        owner: team('Localisation'),
        intendedStartAt: '2027-01-15T08:00:00.000Z',
        gates: [
          {kind: 'validation', required: true},
          {kind: 'workflowStage', required: false},
        ],
      },
      membership: {explicit: [], criteria: {dimension: {locale: 'de-DE'}}},
      log: [
        {
          at: '2026-12-02T09:00:00.000Z',
          by: user('localisation-lead'),
          text: 'Created · kind Bundle',
        },
      ],
    },
    {
      _id: '_.releases.rBlackFriday26',
      model: 'object',
      state: 'ended',
      startAt: '2026-11-27T00:00:00.000Z',
      endAt: '2026-11-30T23:59:00.000Z',
      metadata: {
        title: 'Black Friday 2026',
        releaseKind: 'campaign',
        behaviour: 'flip',
        slug: 'black-friday',
        priority: 60,
        owner: team('Marketing'),
        intendedStartAt: '2026-11-27T00:00:00.000Z',
        intendedEndAt: '2026-11-30T23:59:00.000Z',
        gates: [
          {kind: 'publishedVariant', required: true},
          {kind: 'validation', required: true},
        ],
      },
      membership: {explicit: []},
      log: [
        {
          at: '2026-11-20T10:00:00.000Z',
          by: user('marketing-lead'),
          text: 'Scheduled · 3 versions',
        },
        {at: '2026-11-27T00:00:00.000Z', by: sys, text: 'Live (start time reached)'},
        {
          at: '2026-11-30T23:59:00.000Z',
          by: sys,
          text: 'Ended (end time reached). The site shows Default as it is now.',
        },
      ],
    },
    {
      _id: '_.releases.rHalloween',
      model: 'object',
      state: 'armed',
      startAt: '2027-10-01T00:00:00.000Z',
      endAt: '2027-10-31T23:59:00.000Z',
      metadata: {
        title: 'Halloween',
        releaseKind: 'recurring',
        behaviour: 'flip',
        owner: team('Marketing'),
        intendedStartAt: '2027-10-01T00:00:00.000Z',
        intendedEndAt: '2027-10-31T23:59:00.000Z',
        recurrence: {every: 'year'},
        slug: 'halloween',
        priority: 60,
        gates: [{kind: 'validation', required: true}],
      },
      membership: {explicit: []},
      log: [
        {
          at: '2026-10-31T23:59:00.000Z',
          by: sys,
          text: 'Scheduled again for next year (recurring)',
        },
      ],
    },
    {
      // Today's model, untouched: a bundle of isolated versions (`versions.rE9m3.*`). Lists with the rest, never gets flip.
      _id: '_.releases.rE9m3',
      model: 'legacy',
      releaseType: 'undecided',
      state: 'planning',
      metadata: {
        title: 'E9 base release',
        releaseKind: 'bundle',
        behaviour: 'publishNow',
        owner: team('Editorial'),
        gates: [{kind: 'validation', required: true}],
      },
      membership: {
        explicit: [3, 4].map((i) => ({
          group: BOOKS[i][0],
          lane: 'default',
          mode: 'isolated' as const,
        })),
      },
      log: [{at: '2026-12-09T15:00:00.000Z', by: user('editor'), text: 'Created (today’s model)'}],
    },
  ]
}

/** Live campaigns and tests: what Personalization reads (P-T3 campaigns, X-T1 tests). */
function campaignsAndTests(ws: Workspace): Release[] {
  const winter: Release = {
    _id: '_.releases.rWinterGifts',
    model: 'object',
    state: 'live',
    startAt: '2026-11-24T00:00:00.000Z',
    endAt: '2026-12-26T23:59:00.000Z',
    metadata: {
      title: 'Winter gifts',
      releaseKind: 'campaign',
      behaviour: 'flip',
      slug: 'winter-gifts',
      priority: 60,
      owner: team('Marketing'),
      intendedStartAt: '2026-11-24T00:00:00.000Z',
      intendedEndAt: '2026-12-26T23:59:00.000Z',
      // FUSE: early access was a second release (rLoyalEarly); it is now a row of the same campaign.
      schedule: [
        {
          id: 'early',
          title: 'Early access for loyal customers',
          scope: {audience: 'loyal-customers'},
          startAt: '2026-11-24T00:00:00.000Z',
          endAt: '2026-12-01T00:00:00.000Z',
        },
        {
          id: 'everyone',
          title: 'Everyone',
          scope: {},
          startAt: '2026-12-01T00:00:00.000Z',
          endAt: '2026-12-26T23:59:00.000Z',
        },
      ],
      gates: [
        {kind: 'validation', required: true},
        {kind: 'refIntegrity', required: false},
      ],
    },
    membership: {explicit: []},
    log: [
      {
        at: '2026-11-20T10:00:00.000Z',
        by: user('marketing-lead'),
        text: 'Scheduled · 2 schedule rows',
      },
      {
        at: '2026-11-24T00:00:00.000Z',
        by: sys,
        text: 'Live (start time reached) · Early access for loyal customers',
      },
      {at: '2026-12-01T00:00:00.000Z', by: sys, text: 'Row live · Everyone'},
    ],
  }
  if (ws === 'growth') return [winter]
  return [
    winter,
    {
      _id: '_.releases.rBlurbTest',
      model: 'object',
      state: 'live',
      startAt: '2026-12-07T00:00:00.000Z',
      endAt: '2027-01-04T00:00:00.000Z',
      metadata: {
        title: 'Blurb test',
        releaseKind: 'experiment',
        behaviour: 'experiment',
        owner: team('Growth'),
        intendedStartAt: '2026-12-07T00:00:00.000Z',
        intendedEndAt: '2027-01-04T00:00:00.000Z',
        experiment: {
          provider: 'vercel-flags',
          testKey: 'blurb',
          arms: ['exp-blurb-a', 'exp-blurb-b'],
          winnerRule: 'manual',
        },
        gates: [{kind: 'publishedVariant', required: true}],
      },
      membership: {
        explicit: [],
        criteria: {dimension: {experiment: 'blurb-a'}},
        frozen: [0, 1].flatMap((i) => [
          {group: BOOKS[i][0], lane: 'exp-blurb-a'},
          {group: BOOKS[i][0], lane: 'exp-blurb-b'},
        ]),
      },
      log: [{at: '2026-12-07T00:00:00.000Z', by: sys, text: 'Live (start time reached)'}],
    },
    {
      _id: '_.releases.rCtaTest',
      model: 'object',
      state: 'ended',
      startAt: '2026-11-10T00:00:00.000Z',
      endAt: '2026-12-01T00:00:00.000Z',
      metadata: {
        title: 'Button test',
        releaseKind: 'experiment',
        behaviour: 'experiment',
        owner: team('Growth'),
        intendedStartAt: '2026-11-10T00:00:00.000Z',
        intendedEndAt: '2026-12-01T00:00:00.000Z',
        experiment: {
          provider: 'vercel-flags',
          testKey: 'cta',
          arms: ['exp-cta-a'],
          winnerRule: 'manual',
        },
        gates: [{kind: 'publishedVariant', required: true}],
      },
      membership: {explicit: [{group: BOOKS[5][0], lane: 'exp-cta-a'}], frozen: []},
      log: [
        {at: '2026-12-01T00:00:00.000Z', by: sys, text: 'Ended (end time reached). Pick a winner.'},
      ],
    },
  ]
}

/** Growth has Releases off in the tool list (plugins/README.md), but Localization still reads locale launches. */
/**
 * D12 (Faheem, 10 Dec): Growth gets Releases as a preview, 3 open at a time, publish-together only. So Growth starts
 * with two open releases (the German launch and a scheduled publish) and one done, and has room to open one more.
 * Campaigns and tests are Enterprise only.
 */
function growthOnly(): Release[] {
  const german = shared().find((r) => r._id === '_.releases.rGermanLaunch')!
  return [
    german,
    {
      _id: '_.releases.rSpringList',
      model: 'object',
      state: 'armed',
      startAt: '2027-02-01T08:00:00.000Z',
      metadata: {
        title: 'Spring list',
        description: 'Two revised blurbs, published together on the first of the month.',
        releaseKind: 'bundle',
        behaviour: 'publishNow',
        owner: team('Editorial'),
        intendedStartAt: '2027-02-01T08:00:00.000Z',
        gates: [{kind: 'validation', required: true}],
      },
      membership: {
        explicit: [0, 3].map((i) => ({
          group: BOOKS[i][0],
          lane: 'default',
          mode: 'reference' as const,
        })),
      },
      log: [{at: '2026-12-08T10:00:00.000Z', by: user('editor'), text: 'Scheduled · 2 members'}],
    },
    {
      _id: '_.releases.rEnGbLaunch',
      model: 'object',
      state: 'settled',
      startAt: '2026-11-02T08:00:00.000Z',
      metadata: {
        title: 'English (UK) launch',
        releaseKind: 'bundle',
        behaviour: 'publishNow',
        owner: team('Localisation'),
        intendedStartAt: '2026-11-02T08:00:00.000Z',
        gates: [{kind: 'validation', required: true}],
      },
      membership: {
        explicit: [],
        criteria: {dimension: {locale: 'en-GB'}},
        frozen: [0, 1, 2].map((i) => ({group: BOOKS[i][0], lane: 'loc-en-gb'})),
      },
      log: [
        {
          at: '2026-11-02T08:00:00.000Z',
          by: sys,
          text: 'Published (start time reached) · 3 documents',
        },
      ],
    },
  ]
}

export function releasesFor(ws: Workspace): Release[] {
  const releases = ws === 'growth' ? growthOnly() : [...shared(), ...campaignsAndTests(ws)]
  // Kim's matrix puts some versions inside a release (C1, C6, C9): they are explicit members, and part of the frozen
  // snapshot when the release is already scheduled, so they never show as "joined after scheduling".
  const inRelease = matrix.seededVersions(ws).flatMap((v) => {
    const state = matrix.laneStateOf(v)
    // FUSE: campaign versions are held by their campaign release (below), not listed as members by key.
    if (v.set.some(isCampaignDef) || heldIn(state.release)) return []
    return state.release ? [{release: state.release, group: v.book, lane: keyOf(v.set)}] : []
  })
  const index = indexFor(ws)
  return releases.map((r) => {
    if (r.metadata.behaviour === 'flip') {
      // FUSE: a campaign's members are the versions it holds, isolated copies inside the release.
      const held = index
        .filter((e) => e.release === r._id)
        .map((e) => ({group: e.group, lane: e.lane, mode: 'isolated' as const}))
      return {...r, membership: {...r.membership, explicit: held}}
    }
    const add = inRelease
      .filter((m) => r._id.endsWith(`.${m.release}`))
      .map(({group, lane}) => ({group, lane}))
    if (!add.length) return r
    return {
      ...r,
      membership: {
        ...r.membership,
        explicit: [...r.membership.explicit, ...add],
        ...(r.membership.frozen ? {frozen: [...r.membership.frozen, ...add]} : {}),
      },
    }
  })
}
