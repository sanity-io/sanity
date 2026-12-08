// The rollout plan: every option's rollout, and the milestones they aim at, in one file,
// kit/rollout/plan.json. One file so the picker can rescope in place: in the local studio its
// Rescope panel writes the file through the dev server (vitePlugin.ts), and the change is a
// one-file diff to commit. The deployed studio reads it only.
//
// A milestone is a named, dated target shared by many options ("Variants open beta", 10 Dec). An
// option aims at a milestone, not at a copy of its date, so when the date moves it moves in one
// place. An option can also aim at a bare stage, with or without its own date.
//
// Options are keyed by where they live: `DS-C1/D` for a registry option (row and letter), `c1/b`
// for an old-studio option no registry letter holds (component and option id).
//
// Pure data and pure functions, no React and no `sanity` import.

import planJson from './plan.json'
import {
  type IsoDate,
  isStage,
  type Rollout,
  type RolloutStep,
  type Stage,
  stageIndex,
  STAGE_TITLES,
  validateRollout,
} from './stages'

export interface Milestone {
  title: string
  stage: Stage
  when?: IsoDate
}

export type PlanTarget = {milestone: string} | {stage: Stage; when?: IsoDate}

export interface PlanEntry {
  stage?: Stage
  target?: PlanTarget
  history: RolloutStep[]
}

export interface Plan {
  milestones: Record<string, Milestone>
  options: Record<string, PlanEntry>
}

export const PLAN = planJson as Plan

export const planKey = (where: string, id: string): string => `${where}/${id}`

/** An entry as the cards and audience views read it: a milestone target becomes its stage and date. */
export function resolveEntry(entry: PlanEntry, plan: Plan = PLAN): Rollout {
  const {target} = entry
  if (!target) return {stage: entry.stage, history: entry.history}
  if ('milestone' in target) {
    const milestone = plan.milestones[target.milestone]
    if (!milestone) return {stage: entry.stage, history: entry.history}
    return {
      stage: entry.stage,
      history: entry.history,
      target: {
        stage: milestone.stage,
        ...(milestone.when ? {when: milestone.when} : {}),
        milestone: {id: target.milestone, title: milestone.title},
      },
    }
  }
  return {stage: entry.stage, history: entry.history, target}
}

export function rolloutFor(key: string | undefined, plan: Plan = PLAN): Rollout | undefined {
  const entry = key ? plan.options[key] : undefined
  return entry ? resolveEntry(entry, plan) : undefined
}

/** The milestones in date order, undated last. */
export function milestoneList(plan: Plan = PLAN): (Milestone & {id: string})[] {
  return Object.entries(plan.milestones)
    .map(([id, m]) => ({id, ...m}))
    .sort((a, b) => (a.when ?? '9999').localeCompare(b.when ?? '9999') || a.id.localeCompare(b.id))
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const MILESTONE_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/

/**
 * The plan's rules, as messages. `known`, when given, says which keys name a real option and
 * whether that option is Shipped (GA needs it); a key it lacks is an error.
 */
export function validatePlan(plan: Plan, known?: Map<string, {shipped: boolean}>): string[] {
  const problems: string[] = []
  for (const [id, m] of Object.entries(plan.milestones ?? {})) {
    const where = `milestone ${id}`
    if (!MILESTONE_ID.test(id)) problems.push(`${where}: id must be lowercase words joined by -`)
    if (!m.title?.trim()) problems.push(`${where}: needs a title`)
    if (!isStage(m.stage)) problems.push(`${where}: unknown stage "${String(m.stage)}"`)
    if (m.when !== undefined && !ISO_DATE.test(m.when))
      problems.push(`${where}: date "${m.when}" is not YYYY-MM-DD`)
  }
  for (const [key, entry] of Object.entries(plan.options ?? {})) {
    const where = `option ${key}`
    const option = known?.get(key)
    if (known && !option) problems.push(`${where}: no such option (or a registry letter holds it)`)
    if (!entry.stage && !entry.target) problems.push(`${where}: empty, remove it`)
    if (entry.target && 'milestone' in entry.target && !plan.milestones[entry.target.milestone])
      problems.push(`${where}: no milestone "${entry.target.milestone}"`)
    for (const problem of validateRollout(resolveEntry(entry, plan), option?.shipped ?? true))
      problems.push(`${where}: ${problem}`)
  }
  return problems
}

export function todayIso(now: Date = new Date()): IsoDate {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}` as IsoDate
}

export interface Rescope {
  /** The stage now. `null`: not rolled out to anyone (clears the history). */
  stage: Stage | null
  /** The next target. `null`: none. */
  target: PlanTarget | null
  /** Why, kept on the history step. Required when moving back down the ladder. */
  note?: string
}

/**
 * An entry after a rescope. A change of stage adds a history step dated `date`; the same stage
 * keeps the history as is. Returns undefined when nothing is left (no stage, no target).
 */
export function rescope(
  entry: PlanEntry | undefined,
  change: Rescope,
  date: IsoDate = todayIso(),
): PlanEntry | undefined {
  const history = change.stage ? [...(entry?.history ?? [])] : []
  if (change.stage && change.stage !== entry?.stage)
    history.push({
      stage: change.stage,
      date,
      ...(change.note?.trim() ? {note: change.note.trim()} : {}),
    })
  if (!change.stage && !change.target) return undefined
  return {
    ...(change.stage ? {stage: change.stage} : {}),
    ...(change.target ? {target: change.target} : {}),
    history,
  }
}

/** True when the rescope moves an option back down the ladder (it needs a note). */
export function movesBack(entry: PlanEntry | undefined, stage: Stage | null): boolean {
  return Boolean(entry?.stage && stage && stageIndex(stage) < stageIndex(entry.stage))
}

/** A target's words for a menu: `Variants open beta (Open beta, 10 Dec 2026)`, `Open beta, no date`. */
export function targetWords(target: PlanTarget, plan: Plan = PLAN): string {
  if ('milestone' in target) {
    const m = plan.milestones[target.milestone]
    return m
      ? `${m.title} (${STAGE_TITLES[m.stage]}${m.when ? `, ${m.when}` : ''})`
      : target.milestone
  }
  return `${STAGE_TITLES[target.stage]}${target.when ? `, ${target.when}` : ', no date'}`
}

/** The plan as the file holds it: two-space JSON and a trailing newline, keys in a stable order. */
export function serializePlan(plan: Plan): string {
  const sorted = (o: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)))
  return `${JSON.stringify({milestones: sorted(plan.milestones), options: sorted(plan.options)}, null, 2)}\n`
}
