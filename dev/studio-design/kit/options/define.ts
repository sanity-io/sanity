// The option registry's types and its two builders. Pure data, no React and no `sanity` import, so
// scripts/check.mts can load every project's rows in Node and check them.

import {type Rollout} from '../rollout/stages'

/** The six projects. Each key is also the short code on its chip and in `?projects=`. */
export type ProjectKey = 'lo' | 'pe' | 're' | 'sn' | 'cl' | 'es'

export interface ProjectInfo {
  key: ProjectKey
  /** The workspace folder under projects/ and its URL segment. */
  slug: string
  title: string
  /** The only colour in the picker. Fixed per project, everywhere. */
  color: string
}

export const PROJECTS: Record<ProjectKey, ProjectInfo> = {
  lo: {key: 'lo', slug: 'localization', title: 'Localization', color: '#96ff6f'},
  pe: {key: 'pe', slug: 'personalization', title: 'Personalization', color: '#fcb9ff'},
  re: {key: 're', slug: 'releases', title: 'Releases', color: '#afe3ff'},
  sn: {key: 'sn', slug: 'shell-nav', title: 'Shell and Nav', color: '#ffff9f'},
  cl: {key: 'cl', slug: 'change-legibility', title: 'Change Legibility', color: '#ffc59e'},
  es: {key: 'es', slug: 'empty-states', title: 'Empty states', color: '#d6d6d6'},
}

export const PROJECT_ORDER: ProjectKey[] = ['pe', 'lo', 're', 'sn', 'cl', 'es']

/** Where on screen an option changes things. The Stacked view groups rows by this. */
export type Surface =
  | 'navbar'
  | 'document-header'
  | 'document-list'
  | 'version-inventory'
  | 'form'
  | 'tool-page'

export const SURFACE_TITLES: Record<Surface, string> = {
  'navbar': 'Navbar',
  'document-header': 'Document header',
  'document-list': 'Document list',
  'version-inventory': 'Version inventory',
  'form': 'Form',
  'tool-page': 'Tool page',
}

export const SURFACE_ORDER: Surface[] = [
  'navbar',
  'document-header',
  'document-list',
  'version-inventory',
  'form',
  'tool-page',
]

/**
 * The Figma row id: initiative prefix, track and row, e.g. `CV-T4.3`. Prefixes: CV Content Variants,
 * CR Content Releases, SN Shell and Navigation, CL Change Legibility, ES Empty states.
 */
export type FigmaRowId =
  | `${'CV' | 'CR' | 'SN' | 'CL' | 'ES'}-T${number}.${number}`
  /** Provisional: a question from the old design studio that the Figma file has no row for yet, by its old id (`DS-C13`). Rename it once Figma numbers it. */
  | `DS-${string}`

export const FIGMA_ROW_PATTERN = /^((CV|CR|SN|CL|ES)-T\d+\.\d+|DS-[A-Z0-9]+)$/

/** The registry's status words. "Baseline" and "In PR" are shown by the picker, not stored. */
export type OptionStatus = 'exploring' | 'picked' | 'shipped' | 'lineage'

export type Letter =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M'
  | 'N'

export interface OptionLinks {
  /** Required: the Figma node of the row or option. One number per design (rule 6). */
  figma: string
  linear?: string
  pr?: string
}

/** Why an option lost a round. Required for status `lineage` (rule 7). */
export interface LineageNote {
  round: string
  date: string
  won: string
  why: string
}

export interface OptionDef {
  row: FigmaRowId
  letter: Letter
  title: string
  summary: string
  project: ProjectKey
  status: OptionStatus
  /** Seam ids from baseline.json this option needs in core. Empty when it runs on main as is. */
  seams: string[]
  links: OptionLinks
  lineage?: LineageNote
  /** Where the option came from in an older studio, e.g. `C11 B (variants-design-studio)`. */
  portedFrom?: string
  /**
   * Who gets it, and when: its rollout stage (Internal to GA), the next target, and every move.
   * Separate from `status`, which says where the design decision is. See kit/rollout/stages.ts.
   */
  rollout?: Rollout
}

/**
 * What `Baseline` means on a row: what we have decided to ship, which is main plus the open PRs
 * listed in baseline.json.
 */
export interface BaselineDef {
  summary: string
  /** The PR that put it on main, when an option of this row shipped. */
  pr?: string
}

export interface RowDef {
  row: FigmaRowId
  project: ProjectKey
  /** The Figma track this row sits on, e.g. `T4 · Variants tool`. The Focused rail groups by it. */
  track: string
  title: string
  surfaces: Surface[]
  baseline: BaselineDef
  options: OptionDef[]
}

/** Defines one option. The type makes the Figma row, letter, project, status, seams and links required. */
export function defineOption(option: OptionDef): OptionDef {
  return option
}

/** Defines one row: one design question, with Baseline first and its lettered options. */
export function defineRow(
  row: Omit<RowDef, 'options'> & {options: Omit<OptionDef, 'row' | 'project'>[]},
): RowDef {
  return {
    ...row,
    options: row.options.map((option) =>
      defineOption({...option, row: row.row, project: row.project}),
    ),
  }
}

/** A row's id in the address and the store: lower case, e.g. `cv-t4.3`. */
export function rowKey(row: FigmaRowId | string): string {
  return row.toLowerCase()
}
