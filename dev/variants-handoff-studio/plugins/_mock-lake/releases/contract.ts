// Releases: the mock API contract for the tooling branch. Owned by the Content Releases agent; read by the
// Localization and Personalization tools. Pure types and pure functions, no React and no `sanity` import, so
// check.mts can load it in Node.
//
// The model is docs/initiatives/content-releases/RELEASE-OBJECT-MODEL.md, option R-D (Faheem, 10 Dec 2026:
// "A, go ahead"). Releases are "one more dimension" in this sense:
//  - The CONTENT of a campaign is a variant on the hidden `campaign` dimension (`{campaign: 'halloween'}`). It is an
//    ordinary variant: same definitions, inventory, compare and field sync as locale or audience. FUSE option B
//    (Faheem, 11 Dec): the campaign is a release type; the release owns its hidden definition (`cmp-<slug>`) and points
//    at its lanes by slug. It holds no content.
//  - The release is its own object. It holds no content. It says WHEN a lane is served (window), HOW
//    (behaviour: flip, merge, publishNow, experiment), WHAT must pass first (gates) and WHO runs it (owner).
//  - A test is a release with kind `experiment`. Its end date is stored on the release and shown, read only,
//    on the test (D2, 12 Nov).
//
// Everything here is a PROPOSAL. Nothing past `today` exists in Content Lake. FIELD_STATUS says, per field,
// what is shipped and what needs new work, so no screen presents mock behaviour as shipped.

// --- Status labels (RELEASE-OBJECT-MODEL.md, "Labels used throughout") -------------------------------------

/** today: shipped. OB: open-beta Variants. GA: Variants GA (multivariate, typed). new: this initiative. CL: needs Content Lake. */
export type Status = 'today' | 'OB' | 'GA' | 'new' | 'CL' | 'new · CL'

// --- Kinds and behaviours (§2.2, §2.3) ---------------------------------------------------------------------

export type ReleaseKind = 'campaign' | 'recurring' | 'launch' | 'bundle' | 'experiment'
export type Behaviour = 'flip' | 'merge' | 'publishNow' | 'experiment'

/** The kind sets the behaviour. Only a developer can override it (§2.1), so the mock never does. */
export const KIND_BEHAVIOUR: Record<ReleaseKind, Behaviour> = {
  campaign: 'flip',
  recurring: 'flip',
  launch: 'merge',
  bundle: 'publishNow',
  experiment: 'experiment',
}

/**
 * Three kinds (Faheem, 11 Dec): Bundle, Campaign, Test. A kind is what the release does to content. One document or
 * many, and with or without a date, are facts on the row, not kinds: Studio's "scheduled draft" is a one-document
 * Bundle, a "scheduled publish" is a Bundle with a date, and Launch reads as Bundle. Recurring is a Campaign option
 * ("Repeats every year"). The keys stay, so stored `releaseKind` values still read.
 *
 * Release types (FUSE F1, Faheem 11 Dec): campaign is a release type, not an editor's dimension. A Campaign release
 * points at its lanes (hidden `campaign: <slug>`, option B) and serves them while one of its schedule rows is live;
 * then it steps back and the lanes stay. The type is
 * `metadata.releaseKind` (read it in GROQ as `metadata.releaseKind`). Keys unchanged.
 */
export const KIND_WORDS: Record<ReleaseKind, {label: string; help: string}> = {
  campaign: {
    label: 'Campaign',
    help: 'Show its versions for a while, then step back to Default. Default keeps moving.',
  },
  recurring: {
    label: 'Campaign',
    help: 'A campaign that repeats every year with the versions it keeps.',
  },
  launch: {label: 'Bundle', help: 'At a time, the prepared content becomes the new Default.'},
  bundle: {
    label: 'Bundle',
    help: 'Publish documents together, now or at a time. A single document is a scheduled draft.',
  },
  experiment: {
    label: 'Test',
    help: 'Serve the arms for a while. Default is the control. Then pick a winner.',
  },
}

/** The kinds an editor picks. Recurring is an option of Campaign; Launch reads as Bundle. */
export const PICKER_KINDS: ReleaseKind[] = ['bundle', 'campaign', 'experiment']

/** Today's `metadata.releaseType` read as a kind (§6). No data is rewritten. Old releases never get flip. */
export const LEGACY_KIND: Record<'asap' | 'scheduled' | 'undecided', ReleaseKind> = {
  asap: 'bundle',
  scheduled: 'bundle',
  undecided: 'bundle',
}

// --- States (§2.5) ------------------------------------------------------------------------------------------

/** Editor names. GRADIENT_STATE gives the name gradient uses today; `null` means a new state [CL]. */
export type ReleaseState =
  | 'planning'
  | 'armed'
  | 'live'
  | 'ended'
  | 'settling'
  | 'settled'
  | 'archived'

export const GRADIENT_STATE: Record<ReleaseState, string | null> = {
  planning: 'active',
  armed: 'scheduled',
  live: null,
  ended: null,
  settling: 'publishing',
  settled: 'published',
  archived: 'archived',
}

export const STATE_WORDS: Record<ReleaseState, string> = {
  planning: 'Planning',
  armed: 'Scheduled',
  live: 'Live',
  ended: 'Ended',
  settling: 'Publishing',
  settled: 'Done',
  archived: 'Archived',
}

// --- The release object (§2.1) -------------------------------------------------------------------------------

/** A lane is Default's draft (`default`) or a variant, by variant id (`cmp-halloween`, `loc-de-de`). */
export type Lane = 'default' | string

/**
 * A member points at a lane of one document group. It holds no content.
 * `mode` is for `default` lanes only: `reference` includes the current draft (B-1), `isolated` prepares a
 * separate copy (B-2, today's `versions.<rId>.<id>`). Isolation is the editor's choice per member (§3 #2).
 */
export interface Member {
  group: string
  lane: Lane
  mode?: 'reference' | 'isolated'
}

export interface Criteria {
  /**
   * Every dimension value must match, e.g. `{locale: 'de-DE'}`. FUSE B: `campaign` is never needed: a campaign release's
   * members are its own lanes (`lanesOf`), and other releases never sweep a campaign lane.
   */
  dimension?: Record<string, string>
  schemaTypes?: string[]
}

export type GateKind =
  | 'validation'
  | 'workflowStage'
  | 'approval'
  | 'refIntegrity'
  | 'publishedVariant'
  /** Decided 10 Dec (S-T2 R1): language comes first, so a campaign or arm without a version in a language does not reach its readers. Warns, never blocks. */
  | 'localeCoverage'

/** A gate queries its state; it stores none (I8). `required` gates block Schedule; the rest warn. */
export interface Gate {
  kind: GateKind
  required: boolean
}

export const GATE_WORDS: Record<GateKind, string> = {
  validation: 'Validation passes',
  workflowStage: 'Every member is Approved (read from Workflows)',
  approval: 'The owner approved',
  refIntegrity: 'References stay inside this release or Default',
  publishedVariant: 'Every member has a published version in its lane',
  localeCoverage: 'Readers of every language get this version',
}

/**
 * FUSE: one row of a campaign's schedule. The scope is matched like a reader condition: `locale` on the reader's
 * chain, `market` or `country` by membership (MR2), other keys by equality. `{}` is everyone. A release with no rows
 * has one implicit row: everyone, over the release window (`scheduleOf`).
 */
export interface ScheduleRow {
  id: string
  title: string
  scope: Record<string, string>
  /** Inside the release window. Absent: the release window. */
  startAt?: string
  endAt?: string
}

export interface Experiment {
  /** The platform that assigns visitors to arms. Results come from it, as a link-out until partners confirm. */
  provider: 'vercel-flags' | 'launchdarkly' | 'statsig' | 'growthbook' | 'posthog' | 'amplitude'
  testKey: string
  /** Variant ids. Default is the control: given, not chosen, so it is never listed here. */
  arms: string[]
  winnerRule: 'manual' | 'fromPlatform'
  /**
   * FUSE E5: a test on campaign content. The id of the Campaign release whose lanes carry the arms (each arm is in a
   * `campaign: <slug>` lane). The test is served only where that campaign is live, and its winner merges into the
   * campaign's own Default copy (the lane `campaign: <slug>` with no other conditions), never into Default.
   */
  within?: string
  /** Set by Pick winner. `default` means the control won and nothing merges. */
  winner?: string
}

export interface Release {
  /** `_.releases.<rId>`, one id space for old and new releases. */
  _id: string
  /** Old-model releases (`versions.<rId>.*`) keep working; they list next to new ones and never get flip. */
  model: 'object' | 'legacy'
  /** Present on legacy releases only: today's field, read into `kind` by LEGACY_KIND. */
  releaseType?: 'asap' | 'scheduled' | 'undecided'
  state: ReleaseState
  /** Server-set when armed. Never sent by a client. */
  startAt?: string
  /** Server-set when armed, from `intendedEndAt`. The second timer [CL]. */
  endAt?: string
  metadata: {
    title: string
    description?: string
    releaseKind: ReleaseKind
    behaviour: Behaviour
    /** Whoever runs the campaign owns the release. Editors own their documents. */
    owner: {kind: 'user' | 'team'; id: string; name: string}
    /** The editor's intent, edited freely while planning. */
    intendedStartAt?: string
    intendedEndAt?: string
    recurrence?: {every: 'year'; until?: string}
    /** FUSE: campaign releases only. Ranks overlapping live campaigns (higher wins); equal priority is refused (I6). */
    priority?: number
    /** FUSE: a stable key for analytics and front ends that survives runs, e.g. `black-friday`. Campaigns only. */
    slug?: string
    /** FUSE: campaign releases only. Where and when it is served. */
    schedule?: ScheduleRow[]
    /** Merge-based windows only. A flip needs no revert. */
    onEnd?: 'restore' | 'retract' | 'keep'
    experiment?: Experiment
    gates: Gate[]
    windowLock?: 'open' | 'lock'
    /** Jordan's custom metadata for the v6 drop, carried as is. */
    custom?: Record<string, unknown>
  }
  membership: {
    explicit: Member[]
    criteria?: Criteria
    /** The criteria result frozen at arm (I5). Members that match later show as "joined after scheduling". */
    frozen?: Member[]
  }
  /** Audit trail, newest last. Every action writes one line, with who or what did it. */
  log: {at: string; by: Actor; text: string}[]
}

export type Actor = {kind: 'user' | 'agent' | 'api' | 'system'; id: string}

/** Where each field stands today. Screens that show a field can show its status next to it. */
export const FIELD_STATUS: Record<string, Status> = {
  '_id': 'today',
  'metadata.title': 'today',
  'metadata.description': 'today',
  'metadata.releaseKind': 'new',
  'metadata.behaviour': 'new',
  'metadata.owner': 'new',
  'metadata.intendedStartAt': 'today',
  'startAt': 'today',
  'metadata.intendedEndAt': 'new',
  'endAt': 'new · CL',
  'metadata.recurrence': 'new',
  'metadata.onEnd': 'new',
  'metadata.experiment': 'new',
  'metadata.gates': 'new',
  'metadata.windowLock': 'new · CL',
  'metadata.custom': 'OB',
  'membership.explicit': 'today',
  'membership.criteria': 'new',
  'membership.frozen': 'new',
  'state': 'today',
  'state.live': 'new · CL',
  'state.ended': 'new · CL',
  'lane.campaign': 'GA',
  'criteria.composed': 'GA',
}

// --- What a release needs to know about content --------------------------------------------------------------

/**
 * One version a release can point at: a variant lane of one document group, or a group's Default draft.
 * The mock Lake keeps a fixture index of these; in the real studio they come from the variant documents.
 */
export interface LaneEntry {
  group: string
  title: string
  schemaType: string
  /**
   * The version's key: `keyOf(definitions)`, or `default`. Opaque: never split it, read `definitions` instead
   * (multi-variant, MV). A later switch to a hash changes `keyOf` only.
   */
  lane: Lane
  /** Multi-variant (MV): the definitions this version carries, sorted, at most one per dimension. `[]` for Default. */
  definitions: string[]
  /** Derived from `definitions`: one entry per dimension. `{}` for Default. */
  conditions: Record<string, string>
  hasPublished: boolean
  hasDraft: boolean
  validation: 'ok' | 'error'
  stage?: 'Drafting' | 'In review' | 'Legal' | 'Approved'
  /** True when one of its definitions is not in the dataset yet and only exists in this mock. */
  mockOnly?: boolean
}

/** Multi-variant (MV): a definition is ONE attribute, `dimension: value`. Versions compose them. */
export interface VariantDefinition {
  id: string
  title: string
  dimension: string
  value: string
  priority: number
  /**
   * Derived `{[dimension]: value}`. Kept while views still read it (releases/ until Seven's M3).
   * Prefer `dimension` and `value`; this goes when no view reads it.
   */
  conditions: Record<string, string>
  mockOnly?: boolean
  /** Market only (spec v0.4 M2b): a country carries its ISO 3166 code. */
  iso?: string
  /** Market only (M2b): a group (DACH, EMEA) carries its member ISO codes. */
  members?: string[]
  /**
   * FUSE B: owned by a release, not by editors. The `campaign` definitions (`cmp-<slug>`) are hidden: never in a
   * dimension menu, a version title or DIMENSION_ORDER. The campaign release names them.
   */
  hidden?: true
}

/**
 * Market membership (spec v0.4): does the market value `value` contain the requested market? The request may name an ISO
 * code ('DE') or a value ('germany'). A country contains itself; a group contains its members. One rule for the resolver
 * and for scoped flips (ambientConditions).
 */
export function marketContains(
  value: string,
  requested: string | undefined,
  definitions: VariantDefinition[],
): boolean {
  if (requested === undefined) return false
  if (value === requested) return true
  const market = (v: string) => definitions.find((d) => d.dimension === 'market' && d.value === v)
  const own = market(value)
  if (!own) return false
  const iso = market(requested)?.iso ?? requested
  return own.iso === iso || (own.members ?? []).includes(iso)
}

/** M4 tiebreak: how wide a version's market is. A country is 1, a group its member count; no market is widest. */
export function marketSize(ids: string[], definitions: VariantDefinition[]): number {
  const m = definitionsOf(ids, definitions).find((d) => d.dimension === 'market')
  return m ? (m.members?.length ?? 1) : Number.POSITIVE_INFINITY
}

/** Build a one-attribute definition. */
export const defineVariant = (d: Omit<VariantDefinition, 'conditions'>): VariantDefinition => ({
  ...d,
  conditions: {[d.dimension]: d.value},
})

/**
 * The opaque version key of a definition set: sorted ids joined with '__', `default` for none. The same key as the Lake
 * carrier id minus 'set-' (seed/mv-matrix.ts keyOf; a variant id takes no '+' and no '.').
 */
export const keyOf = (definitionIds: string[]): Lane =>
  definitionIds.length ? [...definitionIds].sort().join('__') : 'default'

/** The definitions of a set, in set order. Unknown ids are skipped. */
export const definitionsOf = (ids: string[], definitions: VariantDefinition[]) =>
  ids.flatMap((id) => definitions.filter((d) => d.id === id))

/** The merged conditions of a set: one entry per dimension. */
export const conditionsOf = (ids: string[], definitions: VariantDefinition[]) =>
  Object.fromEntries(definitionsOf(ids, definitions).map((d) => [d.dimension, d.value]))

/** MV1 and D4: a set has at most one value per dimension. Returns the clashing dimension, if any. */
export function setClash(ids: string[], definitions: VariantDefinition[]): string | undefined {
  const seen = new Set<string>()
  for (const d of definitionsOf(ids, definitions)) {
    if (seen.has(d.dimension)) return d.dimension
    seen.add(d.dimension)
  }
  return undefined
}

/** One reading order for a set everywhere it is named: titles, badges and sentences. Unknown dimensions go last. */
export const DIMENSION_ORDER = ['locale', 'market', 'audience', 'experiment']

/** Sort by DIMENSION_ORDER, then by id, so a set always reads the same way. */
export const byDimension = <T extends {dimension: string; id?: string}>(a: T, b: T) => {
  const rank = (d: string) => {
    const i = DIMENSION_ORDER.indexOf(d)
    return i === -1 ? DIMENSION_ORDER.length : i
  }
  return rank(a.dimension) - rank(b.dimension) || (a.id ?? '').localeCompare(b.id ?? '')
}

/** A version's title: its definitions' titles in DIMENSION_ORDER, joined with ' · '. "Default" for none. */
export function versionTitle(
  entry: Pick<LaneEntry, 'definitions'>,
  definitions: VariantDefinition[],
) {
  // FUSE B: a hidden definition (a campaign's) is named by its release, never in the version title.
  const defs = definitionsOf(entry.definitions, definitions)
    .filter((d) => !d.hidden)
    .sort(byDimension)
  return defs.length ? defs.map((d) => d.title).join(' · ') : 'Default'
}

/** A set's priority: the highest of its definitions (specificity already rewards bigger sets). */
export const setPriority = (ids: string[], definitions: VariantDefinition[]) =>
  Math.max(0, ...definitionsOf(ids, definitions).map((d) => d.priority))

/** Criteria matching on the set: true when any definition in the version has `dimension: value`. */
export const entryHas = (entry: Pick<LaneEntry, 'conditions'>, dimension: string, value: string) =>
  entry.conditions[dimension] === value

// --- The actions ----------------------------------------------------------------------------------------------

/**
 * Named the way Content Lake names actions. Everything the Studio UI can do, the API can do (I9).
 * `create` and `edit` take metadata only; `startAt`, `endAt` and `state` are never client-set.
 */
export type ReleaseAction =
  | {
      type: 'sanity.action.release.create'
      releaseId: string
      metadata: Release['metadata']
      criteria?: Criteria
    }
  | {
      type: 'sanity.action.release.edit'
      releaseId: string
      patch: Partial<Release['metadata']>
      criteria?: Criteria | null
    }
  | {type: 'sanity.action.release.member.add'; releaseId: string; members: Member[]}
  | {
      type: 'sanity.action.release.member.remove'
      releaseId: string
      members: Pick<Member, 'group' | 'lane'>[]
    }
  /** Schedule. Required gates must pass. Freezes membership and sets the timers. */
  | {type: 'sanity.action.release.schedule'; releaseId: string}
  | {type: 'sanity.action.release.unschedule'; releaseId: string}
  /** Publish now: planning → settling → settled, for merge and publishNow. */
  | {type: 'sanity.action.release.publish'; releaseId: string}
  /** End now (flip, experiment). There is no Pause: pause = end now, then schedule again. */
  | {type: 'sanity.action.release.end'; releaseId: string}
  /** Flip → merge: the campaign content becomes Default. Not reversible. */
  | {type: 'sanity.action.release.makePermanent'; releaseId: string}
  /** Experiment, after it ended. `arm: 'default'` keeps Default and merges nothing. */
  | {type: 'sanity.action.release.pickWinner'; releaseId: string; arm: string}
  /** Ended → scheduled again with a new window (recurring, or a paused campaign). */
  | {
      type: 'sanity.action.release.runAgain'
      releaseId: string
      intendedStartAt: string
      intendedEndAt?: string
    }
  | {type: 'sanity.action.release.archive'; releaseId: string}
  | {type: 'sanity.action.release.unarchive'; releaseId: string}

export type ReleaseError =
  | {code: 'notFound'; releaseId: string}
  | {code: 'exists'; releaseId: string}
  | {
      code: 'notAllowed'
      releaseId: string
      from: ReleaseState
      action: ReleaseAction['type']
      hint: string
    }
  | {
      code: 'legacyRelease'
      releaseId: string
      hint: 'old-model releases keep today’s actions; flip, end and pick winner are new-model only'
    }
  | {code: 'gatesBlock'; releaseId: string; failing: GateResult[]}
  | {code: 'windowInvalid'; releaseId: string; hint: string}
  | {code: 'doubleLive'; releaseId: string; other: string; group: string; lane: Lane; hint?: string}
  | {code: 'notInCampaign'; releaseId: string; hint: string}
  | {
      code: 'armsLocked'
      releaseId: string
      hint: 'a scheduled or live test cannot change its arms; end it first'
    }
  | {code: 'membershipFrozen'; releaseId: string; hint: 'unschedule to change members'}
  | {code: 'notAnArm'; releaseId: string; arm: string}
  | {code: 'openLimit'; releaseId: string; limit: number; hint: string}
  | {code: 'kindNotInPlan'; releaseId: string; kind: ReleaseKind; hint: string}
  | {code: 'kindLocked'; releaseId: string; hint: 'the kind is fixed once the release is scheduled'}

export const isReleaseError = (x: unknown): x is ReleaseError =>
  typeof x === 'object' && x !== null && 'code' in x

// --- Transitions (§2.5) -----------------------------------------------------------------------------------------

export interface Transition {
  action: ReleaseAction['type'] | 'timer.start' | 'timer.end' | 'system.settled'
  from: ReleaseState[]
  to: ReleaseState
  label: string
  who: 'owner' | 'system'
  behaviours: Behaviour[]
  reversible: boolean
  status: Status
}

const ALL: Behaviour[] = ['flip', 'merge', 'publishNow', 'experiment']

export const TRANSITIONS: Transition[] = [
  {
    action: 'sanity.action.release.schedule',
    from: ['planning'],
    to: 'armed',
    label: 'Schedule',
    who: 'owner',
    behaviours: ALL,
    reversible: true,
    status: 'today',
  },
  {
    action: 'sanity.action.release.unschedule',
    from: ['armed'],
    to: 'planning',
    label: 'Unschedule',
    who: 'owner',
    behaviours: ALL,
    reversible: true,
    status: 'today',
  },
  {
    action: 'timer.start',
    from: ['armed'],
    to: 'live',
    label: 'Start time reached',
    who: 'system',
    behaviours: ['flip', 'experiment'],
    reversible: true,
    status: 'new · CL',
  },
  {
    action: 'timer.start',
    from: ['armed'],
    to: 'settling',
    label: 'Start time reached',
    who: 'system',
    behaviours: ['merge', 'publishNow'],
    reversible: false,
    status: 'today',
  },
  {
    action: 'sanity.action.release.publish',
    from: ['planning'],
    to: 'settling',
    label: 'Publish now',
    who: 'owner',
    behaviours: ['merge', 'publishNow'],
    reversible: false,
    status: 'today',
  },
  {
    action: 'sanity.action.release.end',
    from: ['live'],
    to: 'ended',
    label: 'End now',
    who: 'owner',
    behaviours: ['flip', 'experiment'],
    reversible: true,
    status: 'new · CL',
  },
  {
    action: 'timer.end',
    from: ['live'],
    to: 'ended',
    label: 'End time reached',
    who: 'system',
    behaviours: ['flip', 'experiment'],
    reversible: true,
    status: 'new · CL',
  },
  {
    action: 'sanity.action.release.makePermanent',
    from: ['live', 'ended'],
    to: 'settling',
    label: 'Make permanent',
    who: 'owner',
    behaviours: ['flip'],
    reversible: false,
    status: 'new',
  },
  {
    action: 'sanity.action.release.pickWinner',
    from: ['ended'],
    to: 'settling',
    label: 'Pick winner',
    who: 'owner',
    behaviours: ['experiment'],
    reversible: false,
    status: 'new',
  },
  {
    action: 'system.settled',
    from: ['settling'],
    to: 'settled',
    label: 'Done',
    who: 'system',
    behaviours: ALL,
    reversible: false,
    status: 'today',
  },
  {
    action: 'sanity.action.release.runAgain',
    from: ['ended'],
    to: 'armed',
    label: 'Run again',
    who: 'owner',
    behaviours: ['flip'],
    reversible: true,
    status: 'new',
  },
  {
    action: 'sanity.action.release.archive',
    from: ['planning', 'ended', 'settled'],
    to: 'archived',
    label: 'Archive',
    who: 'owner',
    behaviours: ALL,
    reversible: true,
    status: 'today',
  },
  {
    action: 'sanity.action.release.unarchive',
    from: ['archived'],
    to: 'planning',
    label: 'Unarchive',
    who: 'owner',
    behaviours: ALL,
    reversible: true,
    status: 'today',
  },
]

/** Old-model releases only get today's transitions. */
export function transitionsFor(release: Release): Transition[] {
  return TRANSITIONS.filter(
    (t) =>
      t.from.includes(release.state) &&
      t.behaviours.includes(release.metadata.behaviour) &&
      (release.model === 'object' || t.status === 'today'),
  )
}

// --- Membership (§2.4) ------------------------------------------------------------------------------------------

const matches = (have: Record<string, string>, want: Record<string, string>) =>
  Object.entries(want).every(([k, v]) => have[k] === v)

/** Live while planning; the frozen snapshot from Schedule on. Explicit ∪ criteria, de-duplicated by {group, lane}. */
export function resolveMembers(release: Release, index: LaneEntry[]): Member[] {
  // FUSE B: a campaign's members are its lanes, the ones keyed by its slug. They are never frozen: the slug is the list.
  const fromCriteria = isCampaign(release)
    ? lanesOf(release, index).map((e) => ({group: e.group, lane: e.lane}))
    : (release.membership.frozen ?? criteriaMembers(release.membership.criteria, index))
  const seen = new Set<string>()
  return [...release.membership.explicit, ...fromCriteria].filter((m) => {
    const k = `${m.group}::${m.lane}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

export function criteriaMembers(criteria: Criteria | undefined, index: LaneEntry[]): Member[] {
  if (!criteria?.dimension && !criteria?.schemaTypes) return []
  return (
    index
      // FUSE B: a campaign lane belongs to its campaign; criteria sweep it only when they name that campaign.
      .filter(
        (e) =>
          e.lane !== 'default' &&
          (campaignOf(e) === undefined || criteria.dimension?.[CAMPAIGN] !== undefined),
      )
      .filter(
        (e) =>
          !criteria.dimension ||
          Object.entries(criteria.dimension).every(([k, v]) => entryHas(e, k, v)),
      )
      .filter((e) => !criteria.schemaTypes || criteria.schemaTypes.includes(e.schemaType))
      .map((e) => ({group: e.group, lane: e.lane}))
  )
}

/** "3 documents joined after scheduling: add?" Members the criteria match now that the frozen snapshot lacks. */
export function joinedAfterSchedule(release: Release, index: LaneEntry[]): Member[] {
  if (!release.membership.frozen) return []
  const frozen = new Set(release.membership.frozen.map((m) => `${m.group}::${m.lane}`))
  return criteriaMembers(release.membership.criteria, index).filter(
    (m) => !frozen.has(`${m.group}::${m.lane}`),
  )
}

// --- Gates ------------------------------------------------------------------------------------------------------

export interface GateResult {
  kind: GateKind
  required: boolean
  result: 'pass' | 'blocks' | 'warns'
  /** The members that fail it, so the UI can link each one. */
  failing: Member[]
  /** localeCoverage only: per failing member, the languages whose readers get their language version instead. */
  missingLocales?: {group: string; lane: Lane; locales: string[]}[]
}

const entryFor = (m: Member, index: LaneEntry[]) =>
  index.find((e) => e.group === m.group && e.lane === m.lane)

export function evaluateGates(release: Release, index: LaneEntry[]): GateResult[] {
  const configured = configuredGates(release, index)
  const coverage = localeCoverage(release, index)
  return coverage ? [...configured, coverage] : configured
}

function configuredGates(release: Release, index: LaneEntry[]): GateResult[] {
  const members = resolveMembers(release, index)
  return release.metadata.gates
    .filter((gate) => gate.kind !== 'localeCoverage')
    .map((gate) => {
      const failing = members.filter((m) => {
        const e = entryFor(m, index)
        if (!e) return true
        switch (gate.kind) {
          case 'validation':
            return e.validation !== 'ok'
          case 'workflowStage':
            return e.stage !== undefined && e.stage !== 'Approved'
          case 'publishedVariant':
            // FUSE B: a campaign's lanes publish like any variant; the hidden campaign key keeps them unserved
            // until a row of the release is live.
            return m.lane !== 'default' && !e.hasPublished && release.metadata.behaviour === 'flip'
          case 'refIntegrity':
          case 'approval':
          case 'localeCoverage':
            return false
        }
      })
      const result = failing.length === 0 ? 'pass' : gate.required ? 'blocks' : 'warns'
      return {kind: gate.kind, required: gate.required, result, failing}
    })
}

const withoutLocale = (c: Record<string, string>) => {
  const {locale: _l, ...rest} = c
  return rest
}

/**
 * S-T2 R1 (decided 10 Dec): the reader's language comes first. A campaign or test arm in the source language does
 * not reach readers who have a version in their own language. Implicit on every campaign and test: it always runs,
 * and it only ever warns. A member fails for a language when the group has a published version in that language
 * and no published version of this lane in it (for example Winter gifts · de-DE).
 */
function localeCoverage(release: Release, index: LaneEntry[]): GateResult | undefined {
  const b = release.metadata.behaviour
  if (b !== 'flip' && b !== 'experiment') return undefined
  const missingLocales: NonNullable<GateResult['missingLocales']> = []
  for (const m of resolveMembers(release, index)) {
    const own = entryFor(m, index)
    if (!own || own.conditions.locale !== undefined) continue
    const published = index.filter(
      (e) => e.group === m.group && e.hasPublished && campaignOf(e) === undefined,
    )
    // FUSE B: a campaign covers a language with one of its own lanes in that language; a test, with a published one.
    const versions = isCampaign(release)
      ? lanesOf(release, index).filter((e) => e.group === m.group)
      : published
    const languages = new Set(
      published
        .filter((e) => e.conditions.locale !== undefined && Object.keys(e.conditions).length === 1)
        .map((e) => e.conditions.locale),
    )
    const covered = new Set(
      versions
        .filter((e) => e.conditions.locale !== undefined)
        .filter((e) => {
          const rest = withoutLocale(e.conditions)
          return matches(rest, own.conditions) && matches(own.conditions, rest)
        })
        .map((e) => e.conditions.locale),
    )
    const locales = [...languages].filter((l) => !covered.has(l)).sort()
    if (locales.length) missingLocales.push({group: m.group, lane: m.lane, locales})
  }
  return {
    kind: 'localeCoverage',
    required: false,
    result: missingLocales.length ? 'warns' : 'pass',
    failing: missingLocales.map(({group, lane}) => ({group, lane})),
    missingLocales,
  }
}

// --- Reading releases for other tools ----------------------------------------------------------------------------

/** The window as other tools should show it: the armed timers once scheduled, the intent before. */
export function windowOf(release: Release): {
  start?: string
  end?: string
  source: 'armed' | 'intended'
} {
  const armed = release.state !== 'planning' && release.startAt !== undefined
  return armed
    ? {start: release.startAt, end: release.endAt, source: 'armed'}
    : {
        start: release.metadata.intendedStartAt,
        end: release.metadata.intendedEndAt,
        source: 'intended',
      }
}

/**
 * D2: a test's end date lives on its release and is shown on the test, read only.
 * Returns undefined when the release is not an experiment or has no end yet (X2 then shows "No end date").
 */
export function testEndDate(
  release: Release,
): {at: string; source: 'armed' | 'intended'; readOnly: true} | undefined {
  if (release.metadata.behaviour !== 'experiment') return undefined
  const w = windowOf(release)
  return w.end ? {at: w.end, source: w.source, readOnly: true} : undefined
}

/** X2: arms lock once a test is scheduled, and stay locked while it runs. */
export const armsLocked = (release: Release) =>
  release.metadata.behaviour === 'experiment' &&
  (release.state === 'armed' || release.state === 'live')

/** FUSE: a campaign release (Campaign kind, recurring or not). */
export const isCampaign = (r: Release) => r.model === 'object' && r.metadata.behaviour === 'flip'

/** FUSE B: the hidden dimension that keys a campaign's lanes. Owned by the release, never shown as a dimension. */
export const CAMPAIGN = 'campaign'

/** FUSE B: the key a campaign's lanes carry: its slug, else its short id. */
export const campaignKey = (r: Release) => r.metadata.slug ?? r._id.replace('_.releases.', '')

/** FUSE B: the hidden definition a campaign release owns, `cmp-<slug>`. */
export const campaignDefinitionId = (slug: string) => `cmp-${slug}`

/** FUSE B: the campaign a lane belongs to (its slug), or undefined for every other lane. */
export const campaignOf = (e: Pick<LaneEntry, 'conditions'>) => e.conditions[CAMPAIGN]

/** FUSE B: the lanes a campaign release points at: every lane keyed by its slug. Never stored on the release. */
export const lanesOf = (r: Release, index: LaneEntry[]) => {
  const key = campaignKey(r)
  return isCampaign(r) ? index.filter((e) => campaignOf(e) === key) : []
}

/** FUSE B: the campaign release whose lanes carry this slug, if any. */
export const campaignBySlug = (releases: Release[], slug: string) =>
  releases.find((r) => isCampaign(r) && campaignKey(r) === slug)

/** FUSE: the rows a campaign is served by. No rows: one row, everyone, over the release window. */
export function scheduleOf(r: Release): (ScheduleRow & {start?: string; end?: string})[] {
  const w = windowOf(r)
  const rows = r.metadata.schedule?.length
    ? r.metadata.schedule
    : [{id: 'everyone', title: 'Everyone', scope: {}}]
  return rows.map((row) => ({...row, start: row.startAt ?? w.start, end: row.endAt ?? w.end}))
}

/**
 * FUSE: is this row serving now? The release must be live. With `now`, the row's own window must hold too; without
 * it (callers that have no clock), every row of a live release counts as live.
 */
export function rowLive(r: Release, row: {start?: string; end?: string}, now?: string): boolean {
  if (r.state !== 'live') return false
  if (now === undefined) return true
  return (row.start === undefined || row.start <= now) && (row.end === undefined || now < row.end)
}

/**
 * P3: a campaign's windows, read from releases (no second clock). FUSE: `campaign` is the release's slug (or id),
 * and there is one entry per release, over its whole window. `scheduleOf` gives the rows.
 */
export function campaignWindows(releases: Release[], campaign: string) {
  return releases
    .filter(
      (r) =>
        isCampaign(r) &&
        (r.metadata.slug === campaign || r._id === campaign || r._id.endsWith(`.${campaign}`)),
    )
    .map((r) => ({releaseId: r._id, title: r.metadata.title, state: r.state, ...windowOf(r)}))
}

// --- The Release row of the perspective menu (spec v0.3, RL1) -------------------------------------------------

/** One row of the Release column: a release that layers versions (merge or publish-now), never a flip or a test. */
export interface MenuRelease {
  releaseId: string
  title: string
  /** The kind's label (KIND_WORDS), e.g. "Bundle" or "Launch". */
  kind: string
  state: ReleaseState
  /** STATE_WORDS: "Planning", "Scheduled", "Publishing". */
  stateWords: string
  /** "No date yet", "Intended 7 Jan", "Scheduled for 7 Jan", "Publishing now". The year shows when it is not now's. */
  windowText: string
  /** The badge tone the Releases tool uses for this state. */
  tone: 'caution' | 'primary' | 'positive' | 'default'
  /** FUSE: the release type, so the Release row can group by it (Bundle, Campaign, Test; Recurring and Launch read as Campaign and Bundle). */
  type: ReleaseKind
}

/** States a release can be picked in: it has versions still to publish. Done and archived releases are history. */
const MENU_STATES: ReleaseState[] = ['planning', 'armed', 'settling']
/** FUSE: a campaign can be picked while planned, scheduled or live; it keeps its versions while it serves. */
const CAMPAIGN_MENU_STATES: ReleaseState[] = ['planning', 'armed', 'live']
const MENU_TONE: Record<'planning' | 'armed' | 'settling' | 'live', MenuRelease['tone']> = {
  planning: 'caution',
  armed: 'primary',
  settling: 'primary',
  live: 'positive',
}
const menuDay = new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'short', timeZone: 'UTC'})
const menuDayYear = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const menuDate = (iso: string, now: string) =>
  (new Date(iso).getUTCFullYear() === new Date(now).getUTCFullYear()
    ? menuDay
    : menuDayYear
  ).format(new Date(iso))

/**
 * The Release row (RL1, FUSE): bundles, launches and campaigns. Tests stay under Test arm (E4: a provider assigns arms).
 * Order follows core's `sortReleases`, so the menu reads like the stack a pick builds: releases with no date first
 * (by title here; core uses creation time), then dated releases, latest first. A pick layers that release and every
 * release after it in this order (`releaseStack`).
 */
export function menuReleases(releases: Release[], now: string): MenuRelease[] {
  const rows = releases.filter((r) =>
    isCampaign(r)
      ? CAMPAIGN_MENU_STATES.includes(r.state)
      : (r.metadata.behaviour === 'merge' || r.metadata.behaviour === 'publishNow') &&
        MENU_STATES.includes(r.state),
  )
  const dateOf = (r: Release) => windowOf(r).start
  rows.sort((a, b) => {
    const da = dateOf(a)
    const db = dateOf(b)
    if (!da && !db) return a.metadata.title.localeCompare(b.metadata.title)
    if (!da) return -1
    if (!db) return 1
    return db.localeCompare(da)
  })
  return rows.map((r) => {
    const start = dateOf(r)
    const end = windowOf(r).end
    const state = r.state as 'planning' | 'armed' | 'settling' | 'live'
    const windowText =
      state === 'settling'
        ? 'Publishing now'
        : state === 'live'
          ? end
            ? `Live until ${menuDate(end, now)}`
            : 'Live'
          : !start
            ? 'No date yet'
            : state === 'armed'
              ? `Scheduled for ${menuDate(start, now)}`
              : `Intended ${menuDate(start, now)}`
    return {
      releaseId: r._id.replace('_.releases.', ''),
      title: r.metadata.title,
      kind: KIND_WORDS[r.metadata.releaseKind].label,
      state: r.state,
      stateWords: STATE_WORDS[r.state],
      windowText,
      tone: MENU_TONE[state],
      type: r.metadata.releaseKind,
    }
  })
}

/** A locale launch: a bundle or launch whose members are all locale lanes ("publish these languages together"). */
export function isLocaleLaunch(release: Release, index: LaneEntry[]): boolean {
  const members = resolveMembers(release, index)
  return (
    members.length > 0 &&
    (release.metadata.behaviour === 'publishNow' || release.metadata.behaviour === 'merge') &&
    members.every((m) => entryFor(m, index)?.conditions.locale !== undefined)
  )
}

// --- Serving (what a visitor gets) --------------------------------------------------------------------------------

/** Who is asking: the reader's own conditions and locale chain, as `servedLane` receives them. */
export interface AmbientReader {
  conditions: Record<string, string>
  localeChain?: string[]
}

/** Does a scope hold for this reader? `locale` on the chain, `market`/`country` by membership (MR2), else equality. */
export function scopeHolds(
  scope: Record<string, string>,
  reader: AmbientReader | undefined,
  definitions: VariantDefinition[] = [],
): boolean {
  return Object.entries(scope).every(([key, value]) =>
    !reader
      ? false
      : key === 'locale'
        ? (reader.localeChain ?? []).includes(value) || reader.conditions.locale === value
        : key === 'market' || key === 'country'
          ? marketContains(
              value,
              reader.conditions.market ?? reader.conditions.country,
              definitions,
            )
          : reader.conditions[key] === value,
  )
}

/** One campaign serving a reader now, and the row that lets it. */
export interface LiveCampaign {
  release: Release
  row: ScheduleRow & {start?: string; end?: string}
  priority: number
}

/**
 * FUSE: the campaign releases serving this reader, highest priority first (then by id, which I6 makes unreachable
 * for overlapping campaigns). A release counts once, through its first live in-scope row. Replaces
 * `ambientConditions`. Without a reader, only rows scoped to everyone count.
 */
export function liveCampaignReleases(
  releases: Release[],
  reader?: AmbientReader,
  definitions: VariantDefinition[] = [],
  now?: string,
): LiveCampaign[] {
  const out: LiveCampaign[] = []
  for (const r of releases) {
    if (!isCampaign(r)) continue
    const row = scheduleOf(r).find(
      (x) =>
        rowLive(r, x, now) &&
        (Object.keys(x.scope).length === 0 || scopeHolds(x.scope, reader, definitions)),
    )
    if (row) out.push({release: r, row, priority: r.metadata.priority ?? 0})
  }
  return out.sort((a, b) => b.priority - a.priority || a.release._id.localeCompare(b.release._id))
}

/**
 * @deprecated FUSE (11 Dec): there is no campaign condition any more. Use `liveCampaignReleases`. Kept so views
 * still compile; it reads only old-shape releases whose criteria name a campaign, and fused data has none.
 *
 * The conditions a live release adds to a request while it is live (ambient conditions, CL4 stepping stone).
 * A flip on `{campaign: 'halloween'}` adds `campaign: 'halloween'`. Experiments add nothing: the platform assigns
 * arms and the frontend sends the arm's condition.
 *
 * Scoped flips: the flip's other criteria are a scope. Early access on `{campaign: 'winter-gifts', audience:
 * 'loyal-customers'}` makes Winter gifts ambient only for a loyal reader. A `locale` key matches the reader's locale
 * chain. A `market` or `country` key matches by membership (MR2, `marketContains`): a scope of `dach` holds for a
 * reader in AT, CH or DE. Without a reader, scoped flips add nothing, because nobody can say the scope holds.
 */
export function ambientConditions(
  releases: Release[],
  reader?: AmbientReader,
  definitions: VariantDefinition[] = [],
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const r of releases) {
    if (r.state !== 'live' || r.metadata.behaviour !== 'flip') continue
    const {campaign, ...scope} = r.membership.criteria?.dimension ?? {}
    if (!campaign) continue
    const inScope = Object.entries(scope).every(([key, value]) =>
      !reader
        ? false
        : key === 'locale'
          ? (reader.localeChain ?? []).includes(value) || reader.conditions.locale === value
          : key === 'market' || key === 'country'
            ? marketContains(
                value,
                reader.conditions.market ?? reader.conditions.country,
                definitions,
              )
            : reader.conditions[key] === value,
    )
    if (inScope) out.campaign = campaign
  }
  return out
}

/** What a reader gets, and how their language was reached (same shape as P-T2's `Served`). */
export interface ServedLane {
  lane: Lane
  /** FUSE: set when the served lane is a live campaign's (keyed by its slug). The id of that campaign release. */
  release?: string
  why: string
  /** Absent without a locale chain. `own`: the reader's exact locale. `fallback`: a later step. `none`: no locale version on the chain, so the source language (or Default). */
  locale?: {kind: 'own' | 'fallback' | 'none'; value?: string}
}

/**
 * Which lane of one group a request gets. Decided 10 Dec (S-T2 R1, R1b; SHARED-CONTEXT D10):
 *  1. Walk the reader's locale chain (`localeChain`, e.g. ['de-AT', 'de-DE']). At each locale, the versions in that
 *     locale whose other conditions match compete: the most specific wins, then the higher priority (so a live
 *     campaign at 60 beats an audience at 20 unless an editor ranks it otherwise). An exact locale beats an audience
 *     version on a fallback locale.
 *  2. After the chain, the source-language versions (no locale condition) compete the same way.
 *  3. Otherwise Default.
 * A campaign lane only matches while its release is live (ambient). Preview and production must run this same order
 * (Release Object Model CL13). Mock of the resolver; the real one is in Content Lake.
 */
export function servedLane(args: {
  /** FUSE: the clock, for campaign schedule rows. Without it, every row of a live campaign counts as live. */
  now?: string
  group: string
  /** Non-locale conditions, e.g. `{audience: 'loyal-customers'}`. A `locale` here is read as a one-step chain. */
  request: Record<string, string>
  /** The reader's languages in order: exact first, then fallbacks. The source language is implied at the end. */
  localeChain?: string[]
  releases: Release[]
  index: LaneEntry[]
  definitions: VariantDefinition[]
}): ServedLane {
  const {locale: requestLocale, ...rest} = args.request
  const chain = args.localeChain ?? (requestLocale ? [requestLocale] : [])
  // FUSE: no campaign condition is added any more; live campaigns are layers (below).
  const conditions: Record<string, string> = {...rest}
  // FUSE: live campaigns serving this reader, highest priority first. Each one is a layer over published content.
  const layers = liveCampaignReleases(
    args.releases,
    {conditions: rest, localeChain: chain},
    args.definitions,
    args.now,
  )
  // FUSE B: a campaign lane is never served on its own; only while its release is live (the layers below).
  const published = args.index.filter(
    (e) =>
      e.group === args.group &&
      e.lane !== 'default' &&
      e.hasPublished &&
      campaignOf(e) === undefined,
  )
  const heldBy = (r: Release) =>
    lanesOf(r, args.index).filter((e) => e.group === args.group && e.hasPublished)
  // Entries built outside the fixtures (from dataset reads) may lack `definitions` until M2: fall back to the lane id.
  const idsOf = (e: LaneEntry) => e.definitions ?? (e.lane === 'default' ? [] : [e.lane])
  const priority = (e: LaneEntry) => setPriority(idsOf(e), args.definitions)
  // G3 (Figma TbGkX3 280:1681): specificity counts dimensions (definitions in the set), not conditions.
  const specificity = (e: LaneEntry) => idsOf(e).length
  // Decided order (spec v0.4 M4, Faheem 10 Dec): specificity, then the narrowest market, then priority, then the key.
  const size = (e: LaneEntry) => marketSize(idsOf(e), args.definitions)
  const bySize = (a: LaneEntry, b: LaneEntry) => {
    const [x, y] = [size(a), size(b)]
    return x === y ? 0 : x < y ? -1 : 1
  }
  const rank = (a: LaneEntry, b: LaneEntry) =>
    specificity(b) - specificity(a) ||
    bySize(a, b) ||
    priority(b) - priority(a) ||
    (a.lane < b.lane ? -1 : a.lane > b.lane ? 1 : 0)
  const decidedBy = (best: LaneEntry, rest: LaneEntry[]) => {
    const next = rest[0]
    if (!next) return ''
    if (specificity(best) !== specificity(next)) return ' It is the most specific match.'
    if (size(best) !== size(next)) {
      const name = (e: LaneEntry) =>
        definitionsOf(idsOf(e), args.definitions).find((d) => d.dimension === 'market')?.title ??
        'no market'
      return ` It is in a narrower market (${name(best)}, not ${name(next)}).`
    }
    if (priority(best) !== priority(next)) return ' It has the higher priority.'
    return ' It ties on specificity and priority, so the first by key is used.'
  }
  const pick = (locale: string | undefined, pool: LaneEntry[] = published) => {
    const ranked = pool
      .filter((e) => e.conditions.locale === locale)
      .filter((e) =>
        Object.entries(withoutLocale(e.conditions)).every(([k, v]) =>
          // FUSE B: the campaign key is not a reader condition; the live release already chose the pool.
          k === CAMPAIGN
            ? true
            : k === 'market'
              ? marketContains(v, conditions.market, args.definitions)
              : conditions[k] === v,
        ),
      )
      .sort(rank)
    return ranked.length
      ? {best: ranked[0], rule: decidedBy(ranked[0], ranked.slice(1))}
      : undefined
  }

  const steps: (string | undefined)[] = [...chain, undefined]
  for (const [i, locale] of steps.entries()) {
    // FUSE: at each locale step, the live campaigns come first (F2: a live campaign wins in its scope), by priority.
    // The reader's language still comes first (CL13): a campaign with no version on this step does not beat it.
    for (const [n, layer] of layers.entries()) {
      const held = pick(locale, heldBy(layer.release))
      if (!held) continue
      const fallback = locale !== undefined && i > 0
      const title = `${layer.release.metadata.title} · ${versionTitle({definitions: idsOf(held.best)}, args.definitions)}`
      const others = layers.slice(n + 1).filter((l) => heldBy(l.release).length)
      const over = others.length
        ? ` It has a higher priority than ${others.map((l) => `"${l.release.metadata.title}"`).join(', ')}.`
        : ''
      const scope =
        Object.keys(layer.row.scope).length === 0 ? '' : ` (${layer.row.title.toLowerCase()})`
      const where =
        locale === undefined
          ? chain.length
            ? ` No version in ${chain.join(' or ')} matches, so the source language is served.`
            : ''
          : fallback
            ? ` ${chain[0]} has no matching version, so ${locale} is used as its fallback.`
            : ''
      return {
        lane: held.best.lane,
        release: layer.release._id,
        why: `${title} is served because "${layer.release.metadata.title}" is live${scope}.${over}${held.rule}${where}`,
        ...(chain.length
          ? {
              locale:
                locale === undefined
                  ? {kind: 'none' as const}
                  : {kind: fallback ? ('fallback' as const) : ('own' as const), value: locale},
            }
          : {}),
      }
    }
    const picked = pick(locale)
    if (!picked) continue
    const {best, rule} = picked
    const title = versionTitle({definitions: idsOf(best)}, args.definitions)
    const fallback = locale !== undefined && i > 0
    const because = `because it matches ${Object.entries(best.conditions)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ')}`
    const where =
      locale === undefined
        ? chain.length
          ? ` No version in ${chain.join(' or ')} matches, so the source language is served.`
          : ''
        : fallback
          ? ` ${chain[0]} has no matching version, so ${locale} is used as its fallback.`
          : ''
    const reached: ServedLane['locale'] = !chain.length
      ? undefined
      : locale === undefined
        ? {kind: 'none'}
        : {kind: fallback ? 'fallback' : 'own', value: locale}
    return {
      lane: best.lane,
      why: `${title} is served ${because}.${rule}${where}`,
      ...(reached ? {locale: reached} : {}),
    }
  }
  return {
    lane: 'default',
    why: 'No version matches this visitor, so Default is served.',
    ...(chain.length ? {locale: {kind: 'none' as const}} : {}),
  }
}

// --- The rules, as one pure reducer ------------------------------------------------------------------------------

export interface World {
  releases: Release[]
  index: LaneEntry[]
}

/**
 * What a plan allows (D12, Faheem 10 Dec: "give Growth a few releases at a time as a preview/trial"). Enforced in the
 * rules, not only on screen: the real limit belongs in Content Lake, like the locale limit (S-T2 R4) [new · CL].
 *  - `openReleases`: at most this many releases in planning, scheduled or live. Ended and done ones don't count.
 *  - `kinds`: Growth publishes together (a locale launch, a scheduled publish). A campaign needs a non-locale
 *    definition (G6, Personalization) and a test is E1, so neither is on Growth.
 */
export interface PlanLimits {
  openReleases?: number
  kinds?: ReleaseKind[]
}

export const PLAN_LIMITS: Record<'growth' | 'enterprise', PlanLimits> = {
  growth: {openReleases: 3, kinds: ['bundle']},
  enterprise: {},
}

const OPEN: ReleaseState[] = ['planning', 'armed', 'live']
export const isOpen = (r: Release) => r.model === 'object' && OPEN.includes(r.state)
export const openCount = (releases: Release[]) => releases.filter(isOpen).length
/** True when the plan allows one more open release. */
export const canOpenAnother = (releases: Release[], limits: PlanLimits = {}) =>
  limits.openReleases === undefined || openCount(releases) < limits.openReleases

const find = (w: World, id: string) =>
  w.releases.find((r) => r._id === id || r._id === `_.releases.${id}`)

const notAllowed = (r: Release, action: ReleaseAction['type'], hint: string): ReleaseError => ({
  code: 'notAllowed',
  releaseId: r._id,
  from: r.state,
  action,
  hint,
})

function canTransition(r: Release, action: ReleaseAction['type']): Transition | undefined {
  return transitionsFor(r).find((t) => t.action === action)
}

/** I7: end after start; an end with no start is invalid. */
function checkWindow(meta: Release['metadata']): string | undefined {
  if (meta.intendedEndAt && !meta.intendedStartAt) return 'an end with no start is invalid'
  if (meta.intendedEndAt && meta.intendedStartAt && meta.intendedEndAt <= meta.intendedStartAt)
    return 'the end must be after the start'
  if ((meta.releaseKind === 'campaign' || meta.releaseKind === 'experiment') && !meta.intendedEndAt)
    return undefined // allowed while planning; Schedule asks for it
  // FUSE: I7 per schedule row, and every row inside the release window.
  for (const row of meta.schedule ?? []) {
    if (row.endAt && !row.startAt) return `"${row.title}": an end with no start is invalid`
    if (row.endAt && row.startAt && row.endAt <= row.startAt)
      return `"${row.title}": the end must be after the start`
    if (row.startAt && meta.intendedStartAt && row.startAt < meta.intendedStartAt)
      return `"${row.title}" starts before the campaign`
    if (row.endAt && meta.intendedEndAt && row.endAt > meta.intendedEndAt)
      return `"${row.title}" ends after the campaign`
  }
  return undefined
}

/** Two windows share time. An open end runs on. */
const overlaps = (a: {start?: string; end?: string}, b: {start?: string; end?: string}) =>
  (a.end === undefined || b.start === undefined || b.start < a.end) &&
  (b.end === undefined || a.start === undefined || a.start < b.end)

/**
 * I6: two releases may not be live with the same behaviour on the same {group, lane}.
 * FUSE: two campaign releases may overlap on a document group, because priority ranks them; they may not share a
 * priority, so the answer never falls to a hidden tiebreak. Launches and tests keep the strict rule.
 */
function doubleLive(w: World, r: Release): ReleaseError | undefined {
  const mine = resolveMembers(r, w.index)
  for (const other of w.releases) {
    if (other._id === r._id || other.metadata.behaviour !== r.metadata.behaviour) continue
    if (other.state !== 'live' && other.state !== 'armed') continue
    const ranked = isCampaign(r) && (r.metadata.priority ?? 0) !== (other.metadata.priority ?? 0)
    if (ranked) continue
    // FUSE: campaigns that never run at the same time do not meet (Winter gifts and next year's Halloween).
    if (isCampaign(r) && !overlaps(windowOf(r), windowOf(other))) continue
    // FUSE B: two campaigns never share a lane key (each has its own slug), so they meet on the document group.
    const at = (m: Member) => (isCampaign(r) ? m.group : `${m.group}::${m.lane}`)
    const theirs = new Set(resolveMembers(other, w.index).map(at))
    const clash = mine.find((m) => theirs.has(at(m)))
    if (clash)
      return {
        code: 'doubleLive',
        releaseId: r._id,
        other: other._id,
        group: clash.group,
        lane: clash.lane,
        ...(isCampaign(r)
          ? {hint: 'two campaigns on one version need different priorities; raise or lower one'}
          : {}),
      }
  }
  return undefined
}

/**
 * FUSE: Run again with a new window clamps every row into it; a row left with no time (it ended before the new
 * start) is dropped. So "pause, then run again from the 12th" drops an early-access row that is already over.
 */
function clampRows(rows: ScheduleRow[], start?: string, end?: string): ScheduleRow[] {
  return rows.flatMap((row) => {
    const s = row.startAt && start && row.startAt < start ? start : row.startAt
    const e = row.endAt && end && row.endAt > end ? end : row.endAt
    if (s && e && e <= s) return []
    return [{...row, ...(s ? {startAt: s} : {}), ...(e ? {endAt: e} : {})}]
  })
}

/** FUSE E5: a test on campaign content names a campaign release, and every arm is in one of that campaign's lanes. */
function notInCampaign(w: World, r: Release): ReleaseError | undefined {
  const within = r.metadata.experiment?.within
  if (!within) return undefined
  const c = find(w, within)
  if (!c || !isCampaign(c))
    return {code: 'notInCampaign', releaseId: r._id, hint: `${within} is not a campaign release`}
  const held = new Set(lanesOf(c, w.index).flatMap((e) => e.definitions))
  const loose = (r.metadata.experiment?.arms ?? []).filter((a) => !held.has(a))
  return loose.length
    ? {
        code: 'notInCampaign',
        releaseId: r._id,
        hint: `arms ${loose.join(', ')} have no version inside "${c.metadata.title}"`,
      }
    : undefined
}

/** D12: an action that opens a release again (create, unarchive, run again) is refused at the plan's limit. */
function overLimit(
  w: World,
  ctx: {limits?: PlanLimits},
  releaseId: string,
): ReleaseError | undefined {
  const limit = ctx.limits?.openReleases
  if (limit === undefined || canOpenAnother(w.releases, ctx.limits)) return undefined
  return {
    code: 'openLimit',
    releaseId,
    limit,
    hint: `this plan has ${limit} open releases at a time; finish or archive one first`,
  }
}

const set = (w: World, r: Release): World => ({
  ...w,
  releases: w.releases.map((x) => (x._id === r._id ? r : x)),
})
const log = (r: Release, at: string, by: Actor, text: string): Release => ({
  ...r,
  log: [...r.log, {at, by, text}],
})

/** Apply one action. Returns the new world, or an error and the world unchanged. */
export function apply(
  w: World,
  action: ReleaseAction,
  ctx: {now: string; by: Actor; limits?: PlanLimits},
): World | ReleaseError {
  if (action.type === 'sanity.action.release.create') {
    const id = action.releaseId.startsWith('_.releases.')
      ? action.releaseId
      : `_.releases.${action.releaseId}`
    if (find(w, id)) return {code: 'exists', releaseId: id}
    const kinds = ctx.limits?.kinds
    if (kinds && !kinds.includes(action.metadata.releaseKind))
      return {
        code: 'kindNotInPlan',
        releaseId: id,
        kind: action.metadata.releaseKind,
        hint: 'this plan publishes releases together; campaigns and tests need Enterprise',
      }
    const full = overLimit(w, ctx, id)
    if (full) return full
    const bad = checkWindow(action.metadata)
    if (bad) return {code: 'windowInvalid', releaseId: id, hint: bad}
    const metadata = {...action.metadata, behaviour: KIND_BEHAVIOUR[action.metadata.releaseKind]}
    const r: Release = {
      _id: id,
      model: 'object',
      state: 'planning',
      metadata,
      membership: {explicit: [], criteria: action.criteria},
      log: [
        {at: ctx.now, by: ctx.by, text: `Created · kind ${KIND_WORDS[metadata.releaseKind].label}`},
      ],
    }
    return {...w, releases: [...w.releases, r]}
  }

  const r = find(w, action.releaseId)
  if (!r) return {code: 'notFound', releaseId: action.releaseId}
  const at = ctx.now

  switch (action.type) {
    case 'sanity.action.release.edit': {
      if (r.state !== 'planning' && (action.patch.releaseKind || action.patch.behaviour))
        return {
          code: 'kindLocked',
          releaseId: r._id,
          hint: 'the kind is fixed once the release is scheduled',
        }
      if (armsLocked(r) && action.patch.experiment)
        return {
          code: 'armsLocked',
          releaseId: r._id,
          hint: 'a scheduled or live test cannot change its arms; end it first',
        }
      if (r.state !== 'planning' && action.criteria !== undefined)
        return {code: 'membershipFrozen', releaseId: r._id, hint: 'unschedule to change members'}
      const metadata = {...r.metadata, ...action.patch}
      metadata.behaviour = KIND_BEHAVIOUR[metadata.releaseKind]
      const bad = checkWindow(metadata)
      if (bad) return {code: 'windowInvalid', releaseId: r._id, hint: bad}
      const criteria =
        action.criteria === null ? undefined : (action.criteria ?? r.membership.criteria)
      return set(
        w,
        log({...r, metadata, membership: {...r.membership, criteria}}, at, ctx.by, 'Edited'),
      )
    }

    case 'sanity.action.release.member.add':
    case 'sanity.action.release.member.remove': {
      if (r.state !== 'planning' && !(r.state === 'live' && r.metadata.behaviour === 'flip'))
        return {code: 'membershipFrozen', releaseId: r._id, hint: 'unschedule to change members'}
      const key = (m: Pick<Member, 'group' | 'lane'>) => `${m.group}::${m.lane}`
      const explicit =
        action.type === 'sanity.action.release.member.add'
          ? [
              ...r.membership.explicit.filter(
                (m) => !action.members.some((n) => key(n) === key(m)),
              ),
              ...action.members,
            ]
          : r.membership.explicit.filter((m) => !action.members.some((n) => key(n) === key(m)))
      const n = action.members.length
      return set(
        w,
        log(
          {...r, membership: {...r.membership, explicit}},
          at,
          ctx.by,
          `${action.type.endsWith('add') ? 'Added' : 'Removed'} ${n} member${n === 1 ? '' : 's'}`,
        ),
      )
    }

    case 'sanity.action.release.schedule': {
      if (!canTransition(r, action.type))
        return notAllowed(r, action.type, 'only a release in planning can be scheduled')
      const m = r.metadata
      if (!m.intendedStartAt)
        return {code: 'windowInvalid', releaseId: r._id, hint: 'set a start time to schedule'}
      if (
        (m.behaviour === 'flip' || m.behaviour === 'experiment') &&
        !m.intendedEndAt &&
        m.releaseKind !== 'recurring'
      )
        return {
          code: 'windowInvalid',
          releaseId: r._id,
          hint: 'a campaign or test needs an end time to schedule',
        }
      const failing = evaluateGates(r, w.index).filter((g) => g.result === 'blocks')
      if (failing.length) return {code: 'gatesBlock', releaseId: r._id, failing}
      const frozen = criteriaMembers(r.membership.criteria, w.index)
      const armed: Release = {
        ...r,
        state: 'armed',
        startAt: m.intendedStartAt,
        endAt: m.intendedEndAt,
        membership: {...r.membership, frozen},
      }
      const clash = doubleLive(w, armed) ?? notInCampaign(w, armed)
      if (clash) return clash
      return set(
        w,
        log(
          armed,
          at,
          ctx.by,
          `Scheduled · ${resolveMembers(armed, w.index).length} members frozen`,
        ),
      )
    }

    case 'sanity.action.release.unschedule': {
      if (!canTransition(r, action.type))
        return notAllowed(r, action.type, 'only a scheduled release can be unscheduled')
      const {startAt: _s, endAt: _e, ...rest} = r
      return set(
        w,
        log(
          {...rest, state: 'planning', membership: {...r.membership, frozen: undefined}},
          at,
          ctx.by,
          'Unscheduled',
        ),
      )
    }

    case 'sanity.action.release.publish': {
      if (!canTransition(r, action.type))
        return notAllowed(r, action.type, 'publish now is for bundles and launches in planning')
      const failing = evaluateGates(r, w.index).filter((g) => g.result === 'blocks')
      if (failing.length) return {code: 'gatesBlock', releaseId: r._id, failing}
      return set(
        w,
        log(
          {...r, state: 'settled', startAt: at},
          at,
          ctx.by,
          `Published · ${resolveMembers(r, w.index).length} documents`,
        ),
      )
    }

    case 'sanity.action.release.end': {
      if (r.model === 'legacy')
        return {
          code: 'legacyRelease',
          releaseId: r._id,
          hint: 'old-model releases keep today’s actions; flip, end and pick winner are new-model only',
        }
      if (!canTransition(r, action.type))
        return notAllowed(r, action.type, 'only a live campaign or test can end')
      return set(
        w,
        log(
          {...r, state: 'ended', endAt: at},
          at,
          ctx.by,
          'Ended now. The site shows Default as it is now.',
        ),
      )
    }

    case 'sanity.action.release.makePermanent': {
      if (!canTransition(r, action.type))
        return notAllowed(r, action.type, 'only a live or ended campaign can be made permanent')
      return set(
        w,
        log(
          {...r, state: 'settled'},
          at,
          ctx.by,
          'Made permanent: the campaign content is now Default (a major version)',
        ),
      )
    }

    case 'sanity.action.release.pickWinner': {
      if (!canTransition(r, action.type))
        return notAllowed(r, action.type, 'pick a winner after the test ends')
      const exp = r.metadata.experiment
      if (!exp || (action.arm !== 'default' && !exp.arms.includes(action.arm)))
        return {code: 'notAnArm', releaseId: r._id, arm: action.arm}
      const text =
        action.arm === 'default'
          ? 'Winner: Default (the control). Nothing merges. The arms are archived.'
          : exp.within
            ? `Winner: ${action.arm}. It merges into the campaign's own Default copy (${exp.within}), not into Default. The other arms are archived.`
            : `Winner: ${action.arm}. It merges into Default (a major version). The other arms are archived.`
      return set(
        w,
        log(
          {
            ...r,
            state: 'settled',
            metadata: {...r.metadata, experiment: {...exp, winner: action.arm}},
          },
          at,
          ctx.by,
          text,
        ),
      )
    }

    case 'sanity.action.release.runAgain': {
      if (!canTransition(r, action.type))
        return notAllowed(r, action.type, 'only an ended campaign can run again')
      const metadata = {
        ...r.metadata,
        intendedStartAt: action.intendedStartAt,
        intendedEndAt: action.intendedEndAt,
        ...(r.metadata.schedule
          ? {schedule: clampRows(r.metadata.schedule, action.intendedStartAt, action.intendedEndAt)}
          : {}),
      }
      const bad = checkWindow(metadata)
      if (bad) return {code: 'windowInvalid', releaseId: r._id, hint: bad}
      const full = overLimit(w, ctx, r._id)
      if (full) return full
      // Run again keeps the members frozen at the first Schedule (unschedule to change them), and checks the gates again.
      const blocking = evaluateGates(r, w.index).filter((g) => g.result === 'blocks')
      if (blocking.length) return {code: 'gatesBlock', releaseId: r._id, failing: blocking}
      const again: Release = {
        ...r,
        metadata,
        state: 'armed',
        startAt: action.intendedStartAt,
        endAt: action.intendedEndAt,
      }
      const clash = doubleLive(w, again)
      if (clash) return clash
      return set(w, log(again, at, ctx.by, 'Scheduled again with a new window'))
    }

    case 'sanity.action.release.archive':
    case 'sanity.action.release.unarchive': {
      if (!canTransition(r, action.type))
        return notAllowed(
          r,
          action.type,
          action.type.endsWith('unarchive')
            ? 'only an archived release can be unarchived'
            : 'a scheduled or live release cannot be archived',
        )
      const state = action.type.endsWith('unarchive') ? 'planning' : 'archived'
      if (state === 'planning') {
        const full = overLimit(w, ctx, r._id)
        if (full) return full
      }
      return set(
        w,
        log({...r, state}, at, ctx.by, state === 'archived' ? 'Archived' : 'Unarchived'),
      )
    }
  }
}

/**
 * The server's timers, run when the clock moves (Temporal's AdvanceReleaseWorkflow in the real Lake).
 * armed → live (flip, experiment) or → settled (merge, publishNow) at startAt; live → ended at endAt.
 * Recurring campaigns re-arm a year later when they end.
 */
export function tick(w: World, now: string): World {
  const system: Actor = {kind: 'system', id: 'timer'}
  let next = w
  for (const r of w.releases) {
    let cur = r
    if (cur.state === 'armed' && cur.startAt && cur.startAt <= now) {
      const live = cur.metadata.behaviour === 'flip' || cur.metadata.behaviour === 'experiment'
      cur = log(
        {...cur, state: live ? 'live' : 'settled'},
        cur.startAt,
        system,
        live
          ? 'Live (start time reached)'
          : `Published (start time reached) · ${resolveMembers(cur, w.index).length} documents`,
      )
    }
    if (cur.state === 'live' && cur.endAt && cur.endAt <= now) {
      cur = log(
        {...cur, state: 'ended'},
        cur.endAt,
        system,
        'Ended (end time reached). The site shows Default as it is now.',
      )
      const rec = cur.metadata.recurrence
      if (rec && cur.startAt && cur.endAt) {
        const plusYear = (iso: string) => {
          const d = new Date(iso)
          d.setUTCFullYear(d.getUTCFullYear() + 1)
          return d.toISOString()
        }
        const start = plusYear(cur.startAt)
        if (!rec.until || start <= rec.until) {
          const end = plusYear(cur.endAt)
          // FUSE: the schedule rows move with the campaign, a year on.
          const rows = cur.metadata.schedule?.map((row) => ({
            ...row,
            ...(row.startAt ? {startAt: plusYear(row.startAt)} : {}),
            ...(row.endAt ? {endAt: plusYear(row.endAt)} : {}),
          }))
          cur = log(
            {
              ...cur,
              state: 'armed',
              startAt: start,
              endAt: end,
              metadata: {
                ...cur.metadata,
                intendedStartAt: start,
                intendedEndAt: end,
                ...(rows ? {schedule: rows} : {}),
              },
            },
            cur.endAt,
            system,
            'Scheduled again for next year (recurring)',
          )
        }
      }
    }
    if (cur !== r) next = set(next, cur)
  }
  return next
}

// --- Words ----------------------------------------------------------------------------------------------------------

const day = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'UTC'})

/** The sentence an editor reads. Git words stay in the API and CLI docs. */
export function plainSentence(
  r: Release,
  index: LaneEntry[],
  definitions: VariantDefinition[],
): string {
  const w = windowOf(r)
  const n = resolveMembers(r, index).length
  const dim = r.membership.criteria?.dimension
  const name = dim
    ? Object.entries(dim)
        .map(([dimension, value]) => ({dimension, value}))
        .sort(byDimension)
        .map(
          ({dimension, value}) =>
            definitions.find((d) => d.dimension === dimension && d.value === value)?.title ?? value,
        )
        .join(' · ')
    : 'the prepared content'
  const s = w.start ? day(w.start) : 'a date to set'
  const e = w.end ? day(w.end) : 'an end to set'
  switch (r.metadata.behaviour) {
    case 'flip': {
      const rows = r.metadata.schedule?.length ?? 0
      const held = lanesOf(r, index).length
      return `Show ${held} version${held === 1 ? '' : 's'} of this campaign ${s}–${e}${rows > 1 ? `, in ${rows} schedule rows` : ''}, then step back to Default.`
    }
    case 'merge':
      return `On ${s}, ${name} becomes the new Default for ${n} document${n === 1 ? '' : 's'}.`
    case 'publishNow':
      return isLocaleLaunch(r, index)
        ? `Publish ${n} language version${n === 1 ? '' : 's'} together on ${s}.`
        : `Publish ${n} draft${n === 1 ? '' : 's'} together on ${s}, as they are then.`
    case 'experiment':
      return `Test ${r.metadata.experiment?.arms.length ?? 0} arm${r.metadata.experiment?.arms.length === 1 ? '' : 's'} against Default ${s}–${e}. Default is the control.`
  }
}
