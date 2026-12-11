// Release changes, stage 1 (Faheem, 11 Dec: "Release changes in Studio", decisions 1 and 2). What a release changes,
// per member document, field by field, against the base its kind names. Pure: the Releases tool's Changes tab reads
// it, and Personalization's campaignChangeSet can build on it later.
//
// The mock's lanes carry no field values, so the values come from the seed's own content (seed/variant-content.json:
// a base per book plus the fields each variant overrides). Campaign, test and release-draft copy below is mock copy,
// written here, because the seed has none. In Studio the same tab reads real documents and uses ChangeList.
import content from '../../../seed/variant-content.json' with {type: 'json'}
import {
  campaignDefinitionId,
  campaignKey,
  isCampaign,
  type Lane,
  type LaneEntry,
  type Release,
  type ReleaseKind,
  resolveMembers,
} from './contract'

export type FieldValue = string | string[]
type Fields = Partial<Record<FieldKey, FieldValue>>

export const FIELDS = [
  ['title', 'Title'],
  ['subtitle', 'Subtitle'],
  ['blurb', 'Blurb'],
  ['highlights', 'Highlights'],
  ['promo', 'Promo strip'],
  ['badge', 'Badge'],
  ['cta', 'Button label'],
] as const
export type FieldKey = (typeof FIELDS)[number][0]

/** The base each kind compares with (proposal: "The base must be named, and it depends on the release kind"). */
export const BASE_WORDS: Record<ReleaseKind, string> = {
  bundle: 'Published now',
  launch: 'Published now',
  campaign: 'Default',
  recurring: 'Default',
  experiment: 'Control',
}

export const baseOf = (release: Release) => BASE_WORDS[release.metadata.releaseKind]

interface Book {
  id: string
  base: Fields
  variants: Record<string, Fields>
}
const BOOKS = (content as {books: Book[]}).books

/** Mock copy for definitions the seed has no content for. */
const EXTRA: Record<string, Fields> = {
  'loc-fr-fr': {
    promo: 'Livraison gratuite dès 35 euros.',
    badge: 'En français',
    cta: 'Ajouter au panier',
  },
  'cmp-winter-gifts': {
    promo: 'Gift-wrapped for free until 24 December.',
    badge: 'Gift idea',
    cta: 'Add as a gift',
  },
  'cmp-black-friday': {
    promo: 'Black Friday: 30% off every hardback, this weekend only.',
    badge: 'Black Friday',
    cta: 'Add at 30% off',
  },
  'cmp-halloween': {
    promo: 'Read by candlelight: our Halloween table.',
    badge: 'Halloween pick',
  },
  'cmp-winter-gifts|loc-de-de': {
    promo: 'Bis zum 24. Dezember kostenlos als Geschenk verpackt.',
    badge: 'Geschenkidee',
    cta: 'Als Geschenk kaufen',
  },
  'cmp-winter-gifts|loc-fr-fr': {
    promo: 'Emballage cadeau offert jusqu’au 24 décembre.',
    badge: 'Idée cadeau',
    cta: 'Offrir ce livre',
  },
  'exp-blurb-b': {badge: 'Staff pick'},
  'exp-cta-a': {cta: 'Buy now'},
}

/** Mock copy: what each bundle's drafts change in a version that is already published. The mock holds no drafts. */
const DRAFT_EDITS: Record<string, Fields> = {
  rE9m3: {promo: 'Free shipping over 250 kr.'},
  rSpringList: {badge: 'New in spring', cta: 'Pre-order'},
  rGermanLaunch: {promo: 'Kostenloser Versand ab 30 Euro.'},
}

/** Blurb test · A: the short blurb, cut at the first comma. */
const shortBlurb = (s: string) => (s.includes(', ') ? `${s.slice(0, s.indexOf(', '))}.` : s)

/**
 * The fields a version shows: the book's base, then each definition's overrides. A campaign's copy goes last, in
 * the version's language when the mock has it: the campaign wins in its scope.
 */
export function valuesOf(group: string, definitions: string[]): Fields {
  const book = BOOKS.find((b) => b.id === group)
  const out: Fields = {...book?.base}
  const locale = definitions.find((d) => d.startsWith('loc-'))
  const ordered = [
    ...definitions.filter((d) => !d.startsWith('cmp-')),
    ...definitions.filter((d) => d.startsWith('cmp-')),
  ]
  for (const id of ordered) {
    Object.assign(out, book?.variants[id], EXTRA[id], locale ? EXTRA[`${id}|${locale}`] : undefined)
    if (id === 'exp-blurb-a' && typeof out.blurb === 'string') out.blurb = shortBlurb(out.blurb)
  }
  return out
}

const same = (a: FieldValue | undefined, b: FieldValue | undefined) =>
  JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

export interface FieldChange {
  key: FieldKey
  title: string
  base?: FieldValue
  next?: FieldValue
}

export interface MemberChange {
  group: string
  lane: Lane
  entry?: LaneEntry
  changed: FieldChange[]
  /** Fields equal to the base: folded as "N fields follow <base>". */
  follows: number
  /** True when the member has no published copy yet, so the base is what its readers get today (Default). */
  newVersion: boolean
}

/** What the release changes, per member, against its kind's base. */
export function releaseChanges(release: Release, index: LaneEntry[]): MemberChange[] {
  const kind = release.metadata.releaseKind
  const rid = release._id.replace('_.releases.', '')
  return resolveMembers(release, index).map((m) => {
    const entry = index.find((e) => e.group === m.group && e.lane === m.lane)
    const defs = entry?.definitions ?? []
    let base: Fields
    let next: Fields
    let newVersion = false
    if (kind === 'campaign' || kind === 'recurring' || isCampaign(release)) {
      // Default: the same version without the campaign key.
      const own = campaignDefinitionId(campaignKey(release))
      base = valuesOf(
        m.group,
        defs.filter((d) => d !== own),
      )
      next = valuesOf(m.group, defs)
    } else if (kind === 'experiment') {
      base = valuesOf(m.group, [])
      next = valuesOf(m.group, defs)
    } else {
      // Published now: the version's published copy, or Default's when it has none yet.
      newVersion = !entry?.hasPublished
      base = valuesOf(m.group, newVersion ? [] : defs)
      next = {...valuesOf(m.group, defs), ...(newVersion ? {} : DRAFT_EDITS[rid])}
    }
    const changed = FIELDS.filter(([k]) => !same(base[k], next[k])).map(([key, title]) => ({
      key,
      title,
      base: base[key],
      next: next[key],
    }))
    return {
      group: m.group,
      lane: m.lane,
      entry,
      changed,
      follows: FIELDS.length - changed.length,
      newVersion,
    }
  })
}

/** Word-level diff (LCS over words and spaces) for one text field. */
export function wordDiff(a: string, b: string): {text: string; op: 'eq' | 'del' | 'ins'}[] {
  const x = a.split(/(\s+)/).filter(Boolean)
  const y = b.split(/(\s+)/).filter(Boolean)
  const t = Array.from({length: x.length + 1}, () => new Array<number>(y.length + 1).fill(0))
  for (let i = x.length - 1; i >= 0; i--)
    for (let j = y.length - 1; j >= 0; j--)
      t[i][j] = x[i] === y[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1])
  const out: {text: string; op: 'eq' | 'del' | 'ins'}[] = []
  const push = (text: string, op: 'eq' | 'del' | 'ins') => {
    const last = out.at(-1)
    if (last?.op === op) last.text += text
    else out.push({text, op})
  }
  let i = 0
  let j = 0
  while (i < x.length && j < y.length) {
    if (x[i] === y[j]) {
      push(x[i], 'eq')
      i++
      j++
    } else if (t[i + 1][j] >= t[i][j + 1]) push(x[i++], 'del')
    else push(y[j++], 'ins')
  }
  while (i < x.length) push(x[i++], 'del')
  while (j < y.length) push(y[j++], 'ins')
  return out
}
