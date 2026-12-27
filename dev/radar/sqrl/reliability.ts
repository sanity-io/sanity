import {RELIABILITY_WINDOW_WEEKS} from './inputs'

export interface SqrlTag {
  tag: string
  major: number
  minor: number
  patch: number
  prerelease?: string | null
  taggedAt: string
  publishedAt?: string | null
  deprecated?: string | null
  /**
   * Whether the commits since the previous tag on this minor line include a
   * user-facing fix to published runtime package code. Omitted when git
   * history was not inspected (defaults to counted).
   */
  hasUserFacingFix?: boolean
}

export interface PatchCommit {
  subject: string
  files: string[]
}

export interface ReliabilityEvent {
  kind: 'deprecation' | 'hotpatch'
  tag: string
  day: string
}

const HOT_PATCH_HOURS = 72
const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS
const WINDOW_DAYS = RELIABILITY_WINDOW_WEEKS * 7

const NON_INCIDENT_SCOPES = new Set([
  'deps',
  'types',
  'release',
  'ci',
  'docs',
  'test',
  'tests',
  'lint',
])
const FIX_SUBJECT_RE = /^(?:fix(?:\(([^)]*)\))?!?:\s|revert\b)/i
const PUBLISHED_RUNTIME_FILE_RE = /^packages\/(?:sanity|groq|@sanity\/(?!types\/)[^/]+)\/src\//
const NON_RUNTIME_PATH_RE =
  /(?:^|\/)(?:__tests__|__mocks__|__fixtures__)\/|\.(?:test|spec|d)\.[cm]?[jt]sx?$|\.md$/i

/** Whether a file path belongs to published runtime package source (not types, tests, or docs). */
export function isPublishedRuntimeFile(filePath: string): boolean {
  return PUBLISHED_RUNTIME_FILE_RE.test(filePath) && !NON_RUNTIME_PATH_RE.test(filePath)
}

/** Whether a commit is a user-facing fix or revert touching published runtime package code. */
export function isUserFacingFixCommit(commit: PatchCommit): boolean {
  const match = FIX_SUBJECT_RE.exec(commit.subject)
  if (!match) return false
  const scope = match[1]?.toLowerCase().trim()
  if (scope && NON_INCIDENT_SCOPES.has(scope)) return false
  return commit.files.some(isPublishedRuntimeFile)
}

/** Whether a patch release's commits contain at least one user-facing runtime fix. */
export function hasUserFacingFix(commits: readonly PatchCommit[]): boolean {
  return commits.some(isUserFacingFixCommit)
}

/**
 * Stable patch tags published within 72h of their minor, each paired with the
 * previous stable tag on the same minor line so callers can inspect the git
 * range `previousTag..tag`.
 */
export function hotpatchCandidates(
  tags: readonly SqrlTag[],
): {tag: SqrlTag; previousTag: SqrlTag}[] {
  const stable = tags.filter((tag) => tag.prerelease == null)
  const minors = new Map(
    stable.filter((tag) => tag.patch === 0).map((tag) => [`${tag.major}.${tag.minor}`, tag]),
  )
  const byMinor = stable.reduce((groups, tag) => {
    const key = `${tag.major}.${tag.minor}`
    groups.set(key, [...(groups.get(key) ?? []), tag])
    return groups
  }, new Map<string, SqrlTag[]>())

  return stable.flatMap((tag) => {
    const minorKey = `${tag.major}.${tag.minor}`
    const base = minors.get(minorKey)
    if (tag.patch === 0 || base === undefined) return []
    const hours = (tagTime(tag) - tagTime(base)) / HOUR_MS
    if (hours > HOT_PATCH_HOURS) return []
    const earlier = (byMinor.get(minorKey) ?? [])
      .filter((candidate) => candidate.patch < tag.patch)
      .toSorted((left, right) => right.patch - left.patch)
    const previousTag = earlier[0]
    return previousTag ? [{tag, previousTag}] : []
  })
}

/**
 * Trailing-window event count of the reference window (1 Jan to 2 Apr 2026),
 * frozen so a later deprecation of a version from that window cannot move
 * every score in the history.
 */
export const RELIABILITY_REFERENCE_COUNT = 4
export const RELIABILITY_REFERENCE_END_DAY = '2026-04-02'

function tagTime(tag: SqrlTag): number {
  return Date.parse(tag.publishedAt || tag.taggedAt)
}

export function utcDay(time: number): string {
  return new Date(time).toISOString().slice(0, 10)
}

function earliest(tags: SqrlTag[]): SqrlTag {
  return tags.reduce((best, tag) => (tagTime(tag) < tagTime(best) ? tag : best))
}

function latest(tags: SqrlTag[]): SqrlTag {
  return tags.reduce((best, tag) => (tagTime(tag) > tagTime(best) ? tag : best))
}

interface Cluster {
  first: SqrlTag
  fixTag: SqrlTag | undefined
}

/** One cluster per npm deprecation message, dated at its first deprecated version, fixed by the next stable release of that major. */
function deprecationClusters(stable: SqrlTag[]): Cluster[] {
  const deprecated = stable.filter((tag) => Boolean(tag.deprecated))
  const messages = [...new Set(deprecated.flatMap((tag) => tag.deprecated ?? []))].sort()
  return messages.map((message) => {
    const group = deprecated.filter((tag) => tag.deprecated === message)
    const last = latest(group)
    const later = stable.filter(
      (tag) => tag.major === last.major && tagTime(tag) > tagTime(last) && tag.deprecated == null,
    )
    return {first: earliest(group), fixTag: later.length > 0 ? earliest(later) : undefined}
  })
}

/**
 * gitTag-derived incidents: one per deprecation cluster, plus each patch
 * published within 72h of its minor that contains a user-facing runtime fix
 * (releases touching only types, dependencies or release CI are excluded).
 * The patch that fixes a cluster is not a second incident, and with
 * `dedupeClusters` neither is a hot-patch that was itself deprecated, since
 * it already sits inside a cluster.
 */
export function reliabilityEvents(
  tags: SqrlTag[],
  options: {dedupeClusters: boolean},
): ReliabilityEvent[] {
  const stable = tags.filter((tag) => tag.prerelease == null)
  const clusters = deprecationClusters(stable)
  const fixNames = clusters.flatMap((cluster) => (cluster.fixTag ? [cluster.fixTag.tag] : []))
  const deprecatedNames = options.dedupeClusters
    ? tags.filter((tag) => Boolean(tag.deprecated)).map((tag) => tag.tag)
    : []
  const notIncidents = new Set([...fixNames, ...deprecatedNames])
  const minors = new Map(
    stable.filter((tag) => tag.patch === 0).map((tag) => [`${tag.major}.${tag.minor}`, tag]),
  )
  const deprecations: ReliabilityEvent[] = clusters.map((cluster) => ({
    kind: 'deprecation',
    tag: cluster.first.tag,
    day: utcDay(tagTime(cluster.first)),
  }))
  const hotPatches: ReliabilityEvent[] = stable
    .filter((tag) => {
      const base = minors.get(`${tag.major}.${tag.minor}`)
      if (tag.patch === 0 || base === undefined) return false
      if (tag.hasUserFacingFix === false) return false
      const hours = (tagTime(tag) - tagTime(base)) / HOUR_MS
      return hours <= HOT_PATCH_HOURS && !notIncidents.has(tag.tag)
    })
    .map((tag) => ({kind: 'hotpatch', tag: tag.tag, day: utcDay(tagTime(tag))}))
  return [...deprecations, ...hotPatches].toSorted((left, right) =>
    left.day.localeCompare(right.day),
  )
}

/** Events in the trailing window that ends on `endDay` (inclusive) and starts 91 days earlier (exclusive). */
export function eventsInWindow(events: ReliabilityEvent[], endDay: string): ReliabilityEvent[] {
  const startDay = utcDay(Date.parse(`${endDay}T00:00:00Z`) - WINDOW_DAYS * DAY_MS)
  return events.filter((event) => event.day > startDay && event.day <= endDay)
}
