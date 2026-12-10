// What is in force: one choice per row, which projects are on, and how each clash is shown. Pure
// functions over the registry, so the address, the setups, the counts and the clash lines can be
// tested without a browser.

import {BASE_TITLE} from '../baseline'
import {type Plan, PLAN, planKey, rolloutFor} from '../rollout/plan'
import {reaches, type Stage, stageIndex} from '../rollout/stages'
import {
  type Letter,
  PROJECT_ORDER,
  type ProjectKey,
  PROJECTS,
  type RowDef,
  rowKey,
  type Surface,
  SURFACE_ORDER,
} from './define'

/** `main`, or the letter of one of the row's options. */
export type Choice = 'baseline' | Letter

export interface Selection {
  /** Row key (`cv-t4.3`) to choice. Rows not named are on Baseline. */
  choices: Record<string, Choice>
  /** Projects switched on, like layers. */
  projects: ProjectKey[]
  /** Per surface: show both projects' options, or only one project's. */
  clashes: Partial<Record<Surface, 'both' | ProjectKey>>
}

export const EMPTY_SELECTION: Selection = {choices: {}, projects: [...PROJECT_ORDER], clashes: {}}

const PROJECT_KEYS = new Set<string>(PROJECT_ORDER)
const isProjectKey = (value: string): value is ProjectKey => PROJECT_KEYS.has(value)

/**
 * Reads `?design=cv-t4.3.b,cv-t1.4.a&projects=pe,lo`. Unknown rows and letters are dropped, not
 * crashed on: an old link still opens, with the rows it can no longer name on Baseline.
 */
export function parseSelection(search: string, rows: RowDef[]): Selection {
  const params = new URLSearchParams(search)
  const byKey = new Map(rows.map((row) => [rowKey(row.row), row]))
  const choices: Record<string, Choice> = {}
  for (const token of (params.get('design') ?? '').split(',')) {
    const match = /^(.+)\.([a-z]+)$/.exec(token.trim().toLowerCase())
    if (!match) continue
    const [, key, letter] = match
    const row = byKey.get(key)
    if (!row) continue
    // `main` is the old name of the baseline, kept so older links still open.
    if (letter === 'baseline' || letter === 'main') continue
    const upper = letter.toUpperCase()
    if (row.options.some((option) => option.letter === upper)) choices[key] = upper as Letter
  }
  const projectsParam = params.get('projects')
  const projects = projectsParam
    ? projectsParam
        .split(',')
        .map((p) => p.trim())
        .filter(isProjectKey)
    : [...PROJECT_ORDER]
  return {choices, projects, clashes: {}}
}

/** Writes the selection into a search string, keeping every other parameter as it was. */
export function serializeSelection(selection: Selection, search = ''): string {
  const params = new URLSearchParams(search)
  const design = Object.entries(selection.choices)
    .filter(([, choice]) => choice !== 'baseline')
    .map(([key, choice]) => `${key}.${choice.toLowerCase()}`)
    .sort()
  if (design.length) params.set('design', design.join(','))
  else params.delete('design')
  const allOn = selection.projects.length === PROJECT_ORDER.length
  if (allOn) params.delete('projects')
  else params.set('projects', selection.projects.join(','))
  const out = params.toString()
  // Keep the commas readable in a link.
  return out ? `?${out.replaceAll('%2C', ',')}` : ''
}

/** The Baseline setup: every row on Baseline, every project on. */
export function baselineSetup(): Selection {
  return {...EMPTY_SELECTION, projects: [...PROJECT_ORDER]}
}

/**
 * The Picked setup: every row on its picked option. A row whose option shipped is on Baseline, since
 * Baseline now is that option.
 */
export function pickedSetup(
  rows: RowDef[],
  projects: ProjectKey[] = [...PROJECT_ORDER],
): Selection {
  const choices: Record<string, Choice> = {}
  for (const row of rows) {
    const picked = row.options.find((option) => option.status === 'picked')
    if (picked) choices[rowKey(row.row)] = picked.letter
  }
  return {choices, projects, clashes: {}}
}

/**
 * An audience view: every row on what that audience sees today. A row shows the option whose
 * rollout stage is at or past the audience's stage (the most advanced one when several are), else
 * Baseline. Internal sees the most; GA sees only what is generally available.
 */
export function audienceSetup(
  rows: RowDef[],
  audience: Stage,
  projects: ProjectKey[] = [...PROJECT_ORDER],
  plan: Plan = PLAN,
): Selection {
  const choices: Record<string, Choice> = {}
  for (const row of rows) {
    const seen = row.options
      .map((option) => ({option, rollout: rolloutFor(planKey(row.row, option.letter), plan)}))
      .filter(({rollout}) => reaches(rollout, audience))
      .sort((a, b) => stageIndex(b.rollout!.stage!) - stageIndex(a.rollout!.stage!))
    if (seen[0]) choices[rowKey(row.row)] = seen[0].option.letter
  }
  return {choices, projects, clashes: {}}
}

export function choiceFor(selection: Selection, row: RowDef): Choice {
  return selection.choices[rowKey(row.row)] ?? 'baseline'
}

/** Rows whose project is on and whose choice is not Baseline. */
export function changedRows(selection: Selection, rows: RowDef[]): RowDef[] {
  return rows.filter(
    (row) => selection.projects.includes(row.project) && choiceFor(selection, row) !== 'baseline',
  )
}

/** Per project, the rows that differ from Baseline (the counts on the Stacked view's layer switches). */
export function changeCounts(selection: Selection, rows: RowDef[]): Record<ProjectKey, number> {
  const counts = Object.fromEntries(PROJECT_ORDER.map((p) => [p, 0])) as Record<ProjectKey, number>
  for (const row of rows) {
    if (choiceFor(selection, row) !== 'baseline') counts[row.project] += 1
  }
  return counts
}

export interface Clash {
  surface: Surface
  projects: ProjectKey[]
  rows: RowDef[]
  resolution: 'both' | ProjectKey
}

/** A clash: two or more projects that are on change the same surface away from Baseline. */
export function findClashes(selection: Selection, rows: RowDef[]): Clash[] {
  const changed = changedRows(selection, rows)
  const out: Clash[] = []
  for (const surface of SURFACE_ORDER) {
    const onSurface = changed.filter((row) => row.surfaces.includes(surface))
    const projects = PROJECT_ORDER.filter((p) => onSurface.some((row) => row.project === p))
    if (projects.length > 1) {
      out.push({
        surface,
        projects,
        rows: onSurface,
        resolution: selection.clashes[surface] ?? 'both',
      })
    }
  }
  return out
}

/**
 * The choice a plugin should render for a row. Baseline when its project is off, or when a clash on
 * one of its surfaces is set to show another project only.
 */
export function effectiveChoice(selection: Selection, rows: RowDef[], row: RowDef): Choice {
  const choice = choiceFor(selection, row)
  if (choice === 'baseline') return 'baseline'
  if (!selection.projects.includes(row.project)) return 'baseline'
  for (const clash of findClashes(selection, rows)) {
    if (!clash.rows.includes(row)) continue
    if (clash.resolution !== 'both' && clash.resolution !== row.project) return 'baseline'
  }
  return choice
}

/** The launcher pill's words: `Baseline`, `Personalization · 3 changes`, or `3 projects · 7 changes`. */
export function launcherLabel(
  selection: Selection,
  rows: RowDef[],
): {text: string; projects: ProjectKey[]} {
  const changed = changedRows(selection, rows)
  const projects = PROJECT_ORDER.filter((p) => changed.some((row) => row.project === p))
  const n = changed.length
  const changes = `${n} ${n === 1 ? 'change' : 'changes'}`
  if (n === 0) return {text: BASE_TITLE, projects}
  if (projects.length === 1) return {text: `${PROJECTS[projects[0]].title} · ${changes}`, projects}
  return {text: `${projects.length} projects · ${changes}`, projects}
}
