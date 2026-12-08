// Rollout stages: who gets an option, and when. One ladder for every project, separate from the
// design status (Exploring, Picked, In PR, Shipped, Lineage), which says where the design decision is.
//
//   Internal     Sanity staff, dogfooding
//   Experiment   a share of users, behind a test
//   Opt-in       anyone who turns it on
//   Closed beta  invited organisations
//   Open beta    everyone on eligible plans, labelled beta
//   GA           everyone
//
// An option may skip stages. Moving back down the ladder needs a note. GA needs design status
// Shipped. The rollouts themselves live in kit/rollout/plan.json (see plan.ts), which the picker's
// Rescope panel edits in the local studio and scripts/check.mts checks.
//
// Pure data and pure functions, no React and no `sanity` import.

export const STAGES = [
  'internal',
  'experiment',
  'opt-in',
  'closed-beta',
  'open-beta',
  'ga',
] as const

export type Stage = (typeof STAGES)[number]

export const STAGE_TITLES: Record<Stage, string> = {
  'internal': 'Internal',
  'experiment': 'Experiment',
  'opt-in': 'Opt-in',
  'closed-beta': 'Closed beta',
  'open-beta': 'Open beta',
  'ga': 'GA',
}

/** Who sees an option at each stage: the legend in the picker and the README. */
export const STAGE_AUDIENCE: Record<Stage, string> = {
  'internal': 'Sanity staff, dogfooding',
  'experiment': 'A share of users, behind a test',
  'opt-in': 'Anyone who turns it on',
  'closed-beta': 'Invited organisations',
  'open-beta': 'Everyone on eligible plans, labelled beta',
  'ga': 'Everyone',
}

/** A date written `YYYY-MM-DD`. */
export type IsoDate = `${number}-${number}-${number}`

export interface RolloutStep {
  stage: Stage
  date: IsoDate
  /** Required when the step moves back down the ladder. */
  note?: string
}

export interface Rollout {
  /** Where the option is now. Unset: not rolled out to anyone yet. */
  stage?: Stage
  /**
   * The next stage it is meant for, and when, if a date is set. `milestone` names the shared
   * milestone it came from (kit/rollout/plan.ts), which holds the stage and date.
   */
  target?: {stage: Stage; when?: IsoDate; milestone?: {id: string; title: string}}
  /** Every move, oldest first. The last entry's stage is `stage`. */
  history: RolloutStep[]
}

export const stageIndex = (stage: Stage): number => STAGES.indexOf(stage)

export const isStage = (value: unknown): value is Stage =>
  typeof value === 'string' && (STAGES as readonly string[]).includes(value)

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/**
 * The rules, as messages. Empty means valid. `shipped` is whether the option's design status is
 * Shipped; GA needs it.
 */
export function validateRollout(rollout: Rollout, shipped: boolean): string[] {
  const problems: string[] = []
  const {stage, target, history} = rollout
  if (stage !== undefined && !isStage(stage)) problems.push(`unknown stage "${String(stage)}"`)
  if (target && !isStage(target.stage))
    problems.push(`unknown target stage "${String(target.stage)}"`)
  if (target?.when !== undefined && !ISO_DATE.test(target.when))
    problems.push(`target date "${target.when}" is not YYYY-MM-DD`)
  if (!Array.isArray(history)) return [...problems, 'history must be a list (empty is fine)']
  let previous: RolloutStep | undefined
  for (const step of history) {
    if (!isStage(step.stage)) problems.push(`history has unknown stage "${String(step.stage)}"`)
    if (!ISO_DATE.test(step.date)) problems.push(`history date "${step.date}" is not YYYY-MM-DD`)
    if (previous) {
      if (step.date < previous.date)
        problems.push(`history is not oldest first (${step.date} after ${previous.date})`)
      if (
        isStage(step.stage) &&
        isStage(previous.stage) &&
        stageIndex(step.stage) < stageIndex(previous.stage) &&
        !step.note?.trim()
      )
        problems.push(
          `moving back from ${STAGE_TITLES[previous.stage]} to ${STAGE_TITLES[step.stage]} needs a note`,
        )
    }
    previous = step
  }
  const last = history.at(-1)
  if (stage && last?.stage !== stage)
    problems.push(`stage is ${stage} but the last history entry is ${last?.stage ?? 'missing'}`)
  if (!stage && history.length) problems.push('history has entries but no current stage')
  if (stage === 'ga' && !shipped) problems.push('GA needs design status Shipped')
  if (target && isStage(target.stage) && stage && isStage(stage)) {
    if (stageIndex(target.stage) <= stageIndex(stage))
      problems.push(
        `target ${STAGE_TITLES[target.stage]} is not after the current stage ${STAGE_TITLES[stage]}`,
      )
  }
  return problems
}

/** An audience sees an option when the option's stage is at or past the audience's own stage. */
export function reaches(rollout: Rollout | undefined, audience: Stage): boolean {
  return rollout?.stage !== undefined && stageIndex(rollout.stage) >= stageIndex(audience)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** `2027-03-12` as `12 Mar 2027`. */
export function shortDate(date: IsoDate): string {
  const [y, m, d] = date.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

/** The chip's words: `Open beta`, `Open beta → GA · 12 Mar 2027`, `→ Open beta`. Null with no rollout. */
export function rolloutLabel(rollout: Rollout | undefined): string | null {
  if (!rollout || (!rollout.stage && !rollout.target)) return null
  const now = rollout.stage ? STAGE_TITLES[rollout.stage] : ''
  if (!rollout.target) return now
  const next = `→ ${STAGE_TITLES[rollout.target.stage]}${rollout.target.when ? ` · ${shortDate(rollout.target.when)}` : ''}`
  return now ? `${now} ${next}` : next
}
