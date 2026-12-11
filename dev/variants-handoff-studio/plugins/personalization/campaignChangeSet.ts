// What a campaign changes (release diff proposal EdugetgK…, approved 11 Dec; FUSE option B). A campaign holds no
// content: it points at its lanes (hidden `campaign: <slug>`). So "what changes" is each of those lanes compared with
// Default, for the readers the lane reaches. This is the shared, pure part: the Releases tool's Changes tab and the
// Personalization views both read it. Field diffs need the documents and stay in the Changes tab.
import {
  CAMPAIGN,
  type LaneEntry,
  lanesOf,
  type Release,
  type VariantDefinition,
  versionTitle,
} from '../_mock-lake/releases/contract'

export interface CampaignChange {
  /** The document group (one page). */
  group: string
  title: string
  lane: LaneEntry['lane']
  /** Who reads this version instead of Default, without the hidden campaign key: "de-DE · Loyal customers", or "Everyone". */
  reaches: string
  /** The visible conditions of the lane (campaign key removed). */
  conditions: Record<string, string>
}

export interface CampaignChangeSet {
  /** Compared with: a campaign's lanes always read against Default (proposal: base per kind). */
  base: 'Default'
  changes: CampaignChange[]
  pages: number
  audiences: string[]
  locales: string[]
  /** One line for lists, e.g. "Changes 4 pages for Loyal customers in 3 locales". */
  summary: string
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export function campaignChangeSet(
  release: Release,
  index: LaneEntry[],
  definitions: VariantDefinition[],
): CampaignChangeSet {
  const changes = lanesOf(release, index).map((e): CampaignChange => {
    const conditions = Object.fromEntries(
      Object.entries(e.conditions).filter(([key]) => key !== CAMPAIGN),
    )
    return {
      group: e.group,
      title: e.title,
      lane: e.lane,
      // A lane keyed by the campaign alone reaches everyone in the campaign's scope. "Default" would read as the
      // base it is compared with.
      reaches:
        versionTitle(e, definitions) === 'Default' ? 'Everyone' : versionTitle(e, definitions),
      conditions,
    }
  })
  const pages = new Set(changes.map((c) => c.group)).size
  const byId = new Map(definitions.map((d) => [d.id, d]))
  // Names, not keys: "Loyal customers", not loyal-customers.
  const named = (dimension: string) =>
    [
      ...new Set(
        lanesOf(release, index).flatMap((e) =>
          e.definitions.flatMap((id) => {
            const d = byId.get(id)
            return d && !d.hidden && d.dimension === dimension ? [d.title] : []
          }),
        ),
      ),
    ].toSorted()
  const audiences = named('audience')
  const locales = named('locale')
  const who = audiences.length ? ` for ${audiences.join(', ')}` : ' for everyone in its scope'
  const where = locales.length ? ` in ${plural(locales.length, 'locale')}` : ''
  return {
    base: 'Default',
    changes,
    pages,
    audiences,
    locales,
    summary: pages === 0 ? 'Changes nothing yet' : `Changes ${plural(pages, 'page')}${who}${where}`,
  }
}
