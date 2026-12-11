// MV-D reseed of the Enterprise tooling dataset from seed/mv-matrix.ts (Kim, 10 Dec 2026). Additive and idempotent:
//  1. one-attribute definitions: created when missing; metadata.type (= dimension), title and priority set when present,
//  2. carrier definitions (`set-<ids joined by __>`, metadata.type 'set') for every seeded set of 2+ definitions,
//  3. the matrix versions: a version that already exists is left as it is (the Winterhold demo keeps its history),
//  4. C8: the base of each stale version is rewritten unchanged afterwards, so the version is older than its source.
// It never deletes. The clean-up before it is a separate, confirmed step (RESEED-DELETION-LIST-enterprise.md).
//
// Releases: versions inside a release need that release in the Lake. They are skipped unless `--releases` is passed,
// which creates the missing ones (rGermanLaunch, and since the fuse rWinterGifts) with the mock's titles. Seven agreed on
// 10 Dec; the Releases mock stays the source for the Releases tool.
// FUSE, option B (spec v0.5, Seven's contract 0fb2fafe27, 11 Dec): a campaign release owns a hidden definition
// `cmp-<slug>` (metadata.hidden) and points at the lanes whose set includes it; it holds no content. The seed writes the
// hidden definitions, the campaign lanes as published versions, and (with --releases) the campaign metadata on the
// releases: rWinterGifts is created, the older rBlackFriday / rHalloween get releaseKind + slug + priority.
// Removals (the option A copies held in rWinterGifts, rLoyalEarly) are on the deletion list, not here.
//
// Run from dev/variants-handoff-studio:  node --experimental-strip-types seed/seed-mv.mts [--execute] [--releases]
// Without --execute it only prints what it would write. The token is read from ~/.config/sanity/config.json.

import {readFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'

import {createClient, type SanityClient} from '@sanity/client'

import {
  CAMPAIGN_DEFINITIONS,
  carrierDefinitions,
  definitionsFor,
  lakeVariantId,
  seededVersions,
  type MatrixVersion,
} from './mv-matrix.ts'

const projectId = 'ppsg7ml5'
const dataset = 'tooling-enterprise'
if (dataset !== 'tooling-enterprise')
  throw new Error('refusing to write outside tooling-enterprise')

const execute = process.argv.includes('--execute')
const withReleases = process.argv.includes('--releases')

const warn = console.warn
console.warn = (...args: unknown[]) => {
  if (String(args[0]).includes('experimental API version')) return
  warn(...args)
}

const token = JSON.parse(
  readFileSync(join(homedir(), '.config', 'sanity', 'config.json'), 'utf8'),
).authToken
if (typeof token !== 'string' || !token)
  throw new Error('No Sanity CLI authToken; run `sanity login`')
const x: SanityClient = createClient({
  projectId,
  dataset,
  apiVersion: 'X',
  useCdn: false,
  token,
  perspective: 'raw',
})

const log = (...a: unknown[]) => console.log(execute ? '' : '[dry]', ...a)
const errBody = (e: unknown) => {
  const b = (e as {response?: {body?: {error?: unknown}}})?.response?.body
  return b ? JSON.stringify(b.error ?? b) : String((e as Error)?.message ?? e)
}
const bare = (id: string) => id.replace(/^_\.variants\./, '')
const act = async (action: Record<string, unknown> | Record<string, unknown>[], tag: string) => {
  if (execute) await x.action(action as never, {tag: `tooling-enterprise.seed-mv.${tag}`})
}

/** The mock's release titles, for the releases this seed may create. */
// Seven's OK (10 Dec): same ids and exact titles as the Releases mock, undecided with no dates, never scheduled or
// published by this seed, and a description saying they only mirror membership.
const MIRROR = 'Mirror of the Releases mock (tooling studio); membership only.'
const RELEASES: Record<
  string,
  {title: string; releaseType: 'undecided'; description: string} & Record<string, unknown>
> = {
  rGermanLaunch: {
    title: 'German launch',
    releaseType: 'undecided',
    description: MIRROR,
    releaseKind: 'launch',
  },
  // Same values as the mock's rWinterGifts (fixtures.ts). No dates on the Lake release: this seed never schedules.
  rWinterGifts: {
    title: 'Winter gifts',
    releaseType: 'undecided',
    description: MIRROR,
    releaseKind: 'campaign',
    slug: 'winter-gifts',
    priority: 60,
    schedule: [
      {
        _key: 'early',
        id: 'early',
        title: 'Early access for loyal customers',
        scope: {audience: 'loyal-customers'},
        startAt: '2026-11-24T00:00:00.000Z',
        endAt: '2026-12-01T00:00:00.000Z',
      },
      {
        _key: 'everyone',
        id: 'everyone',
        title: 'Everyone',
        scope: {},
        startAt: '2026-12-01T00:00:00.000Z',
        endAt: '2026-12-26T23:59:00.000Z',
      },
    ],
  },
}

// ------------------------------------------------------------------ 1 + 2 · definitions
async function seedDefinitions() {
  const stored = await x.fetch<
    {_id: string; priority?: number; metadata?: {title?: string; type?: string}}[]
  >(`*[_type == "system.variant"]{_id, priority, metadata}`)
  const have = new Map(stored.map((d) => [bare(d._id), d]))
  const wanted = [
    ...definitionsFor('enterprise').map((d) => ({
      id: d.id,
      title: d.title,
      type: d.dimension as string,
      conditions: {[d.dimension]: d.value},
      priority: d.priority,
      // Markets (spec v0.4): a country carries its ISO code; a group (M2b) carries its member countries.
      extra: d.members
        ? {level: 'group', members: d.members}
        : d.dimension === 'market'
          ? {level: 'country', iso: d.iso}
          : {},
    })),
    // Option B: one hidden definition per campaign release, owned by it (never in a menu).
    ...CAMPAIGN_DEFINITIONS.map((d) => ({
      id: d.id,
      title: d.title,
      type: d.dimension as string,
      conditions: {[d.dimension]: d.value},
      priority: d.priority,
      extra: {hidden: true},
    })),
    ...carrierDefinitions('enterprise'),
  ]
  // Conditions are stored as a list of {_type: 'condition', name, value}, as core writes them. A record ({locale:
  // 'de-AT'}) is accepted by the action but stored as an object, which core and the tools' GROQ do not read (10 Dec).
  const conditionList = (c: Record<string, string>) =>
    Object.entries(c).map(([name, value]) => ({_type: 'condition', name, value}))
  const stored2 = await x.fetch<{_id: string; conditions?: unknown}[]>(
    `*[_type == "system.variant"]{_id, conditions}`,
  )
  const asObject = new Set(
    stored2.filter((d) => d.conditions && !Array.isArray(d.conditions)).map((d) => bare(d._id)),
  )
  let created = 0
  let edited = 0
  for (const d of wanted) {
    const current = have.get(d.id)
    if (!current) {
      log('create definition', d.id, d.type)
      await act(
        {
          actionType: 'sanity.action.variant.definition.create',
          variantId: d.id,
          conditions: conditionList(d.conditions),
          priority: d.priority,
          metadata: {title: d.title, type: d.type, ...('extra' in d ? d.extra : {})},
        },
        'definition',
      )
      created++
    } else if (asObject.has(d.id)) {
      log('fix conditions to a list', d.id)
      await act(
        {
          actionType: 'sanity.action.variant.definition.edit',
          variantId: d.id,
          patch: {set: {conditions: conditionList(d.conditions)}},
        },
        'definition',
      )
      edited++
    } else if (
      'extra' in d &&
      Object.keys(d.extra).length &&
      JSON.stringify(
        Object.fromEntries(
          Object.keys(d.extra).map((k) => [
            k,
            (current.metadata as Record<string, unknown> | undefined)?.[k],
          ]),
        ),
      ) !== JSON.stringify(d.extra)
    ) {
      log('set metadata', d.id, JSON.stringify(d.extra), `title ${d.title}`)
      await act(
        {
          actionType: 'sanity.action.variant.definition.edit',
          variantId: d.id,
          patch: {
            set: {
              ...Object.fromEntries(Object.entries(d.extra).map(([k, v]) => [`metadata.${k}`, v])),
              'metadata.type': d.type,
              'metadata.title': d.title,
              'priority': d.priority,
            },
          },
        },
        'definition',
      )
      edited++
    } else if (
      current.metadata?.type !== d.type ||
      current.metadata?.title !== d.title ||
      current.priority !== d.priority
    ) {
      log('edit definition', d.id, `type ${current.metadata?.type ?? '(none)'} → ${d.type}`)
      await act(
        {
          actionType: 'sanity.action.variant.definition.edit',
          variantId: d.id,
          patch: {
            set: {'metadata.type': d.type, 'metadata.title': d.title, 'priority': d.priority},
          },
        },
        'definition',
      )
      edited++
    }
  }
  console.log(`definitions: ${wanted.length} wanted, ${created} created, ${edited} edited`)
}

// ------------------------------------------------------------------ 3 · versions
const releaseExists = async (id: string) =>
  Boolean(await x.fetch(`count(*[_id == $id]) > 0`, {id: `_.releases.${id}`}))

async function ensureRelease(id: string) {
  if (await releaseExists(id)) return true
  if (!withReleases) return false
  const meta = RELEASES[id]
  if (!meta) throw new Error(`seed-mv: no title for release ${id}`)
  log('create release', id, meta.title)
  await act({actionType: 'sanity.action.release.create', releaseId: id, metadata: meta}, 'release')
  return true
}

async function baseOf(id: string): Promise<Record<string, unknown>> {
  const doc = await x.fetch<Record<string, unknown> | null>(`*[_id == $id][0]`, {id})
  if (!doc) throw new Error(`seed-mv: no base document ${id}`)
  const {_id, _rev, _createdAt, _updatedAt, _system, ...content} = doc
  return content
}

/** Where a matrix version lives in the Lake. A published release member is published: the flip serves it. */
const bundleOf = (v: MatrixVersion) => (v.state.kind === 'release' ? v.state.release : 'drafts')

async function seedVersions() {
  const skipped: string[] = []
  let created = 0
  const stale = new Set<string>()
  for (const v of seededVersions('enterprise')) {
    const variantId = bare(lakeVariantId(v.set))
    const bundleId = bundleOf(v)
    const label = `${v.case} ${v.book} ${variantId} (${v.state.kind}${'release' in v.state && v.state.release ? ` ${v.state.release}` : ''})`
    if (v.stale) stale.add(v.book)
    const exists = await x.fetch<number>(
      `count(*[_system.group._ref == $book && coalesce(_system.variants[0]._ref, _system.variant._ref) == $ref
        && coalesce(_system.bundleId, "published") in $bundles])`,
      {
        book: v.book,
        ref: `_.variants.${variantId}`,
        bundles: v.state.kind === 'published' ? ['published'] : [bundleId],
      },
    )
    if (exists) {
      log('keep', label)
      continue
    }
    if (bundleId !== 'drafts' && !(await ensureRelease(bundleId))) {
      skipped.push(
        `${label}: release ${bundleId} is not in the Lake (pass --releases after Seven's OK)`,
      )
      continue
    }
    const document = {...(await baseOf(v.book)), ...v.content}
    const actions: Record<string, unknown>[] = [
      {
        actionType: 'sanity.action.document.variant.create',
        publishedId: v.book,
        variantId,
        bundleId,
        document,
      },
    ]
    if (v.state.kind === 'published') {
      actions.push({
        actionType: 'sanity.action.document.variant.publish',
        publishedId: v.book,
        variantId,
        bundleId,
      })
    }
    log('create', label)
    try {
      await act(actions, 'version')
      created++
    } catch (e) {
      skipped.push(`${label}: ${errBody(e)}`)
    }
  }
  console.log(`versions: ${created} created`)
  for (const s of skipped) console.log('  skipped', s)
  return stale
}

// ------------------------------------------------------------------ 4 · stale versions (C8)
async function touchBases(books: Set<string>) {
  for (const id of books) {
    const doc = await x.fetch<Record<string, unknown> | null>(`*[_id == $id][0]`, {id})
    if (!doc) continue
    const {_rev, _updatedAt, _createdAt, ...rest} = doc
    log('touch base (same content, new revision)', id, `was _rev ${String(_rev)}`)
    if (execute) await x.createOrReplace(rest as never, {tag: 'tooling-enterprise.seed-mv.touch'})
  }
}

// ------------------------------------------------------------------ 5 · campaign metadata on older releases (option B)
/**
 * Lake releases made before the fuse, with the mock's campaign values (fixtures.ts: rBlackFriday26, rHalloween). The
 * Lake id rBlackFriday stays: lanes are found by slug, not by release id. Seven asked for a patch, not a delete (11 Dec).
 */
const CAMPAIGN_RELEASES: Record<string, Record<string, unknown>> = {
  rBlackFriday: {releaseKind: 'campaign', slug: 'black-friday', priority: 60},
  // Interim kinds (Faheem, 11 Dec; mock ccc9f05f97): Bundle, Campaign, Test. Stored values stay: 'recurring' reads as a
  // Campaign with the recurring option, and rGermanLaunch's 'launch' reads as a Bundle.
  rHalloween: {releaseKind: 'recurring', recurrence: 'yearly', slug: 'halloween', priority: 60},
}

async function patchCampaignReleases() {
  for (const [id, want] of Object.entries(CAMPAIGN_RELEASES)) {
    const meta = await x.fetch<Record<string, unknown> | null>(`*[_id == $id][0].metadata`, {
      id: `_.releases.${id}`,
    })
    if (!meta) {
      log('no release', id, '(skipped)')
      continue
    }
    const set = Object.fromEntries(
      Object.entries(want)
        .filter(([k, v]) => meta[k] !== v)
        .map(([k, v]) => [`metadata.${k}`, v]),
    )
    if (!Object.keys(set).length) {
      log('keep release', id)
      continue
    }
    log('patch release', id, JSON.stringify(set))
    if (!withReleases) continue
    await act({actionType: 'sanity.action.release.edit', releaseId: id, patch: {set}}, 'release')
  }
}

await seedDefinitions()
await patchCampaignReleases()
const stale = await seedVersions()
await touchBases(stale)
if (!execute) console.log('Dry run. Pass --execute to write.')
