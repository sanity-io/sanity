import {type Phase} from '../config'

export type Scheme = 'light' | 'dark'
export type ViewportName = 'desktop' | 'mobile'

/** A Playwright selector. Prefer `[data-testid="…"]`. */
export type Selector = string

/**
 * One step of reaching a state. Steps never write to documents: the runner aborts every
 * mutation request unless the state sets `allowMutations`.
 */
export type Step =
  | {click: Selector; nth?: number}
  | {hover: Selector; nth?: number}
  /** Focus with keyboard modality, so `:focus-visible` styles apply. */
  | {focus: Selector; nth?: number}
  | {press: string; times?: number}
  /** Fill a search or filter input. Never a document field. */
  | {fill: Selector; text: string}
  | {waitFor: Selector; state?: 'visible' | 'hidden' | 'attached'}
  | {scroll: Selector; y: number}
  | {waitMs: number}

export interface StateDefinition {
  id: string
  title: string
  /** Studio path below the workspace base path; `{name}` expands to `documents.name.id`. */
  path: string
  /** Visible before the steps run (default: the studio navbar). */
  ready?: Selector[]
  steps?: Step[]
  /** Visible once the state is reached. */
  expect?: Selector[]
  viewports?: ViewportName[]
  schemes?: Scheme[]
  /** `keep` leaves the pointer where the steps put it (hover states); default parks it. */
  pointer?: 'park' | 'keep'
  axe?: boolean
  allowMutations?: boolean
  /** `anonymous` captures without a session (login screens). */
  auth?: 'session' | 'anonymous'
  notes?: string
}

export interface SurfaceDefinition {
  id: string
  title: string
  phase: Phase
  states: StateDefinition[]
  notes?: string
}

export interface KeyboardWalkDefinition {
  id: string
  title: string
  phase: Phase
  path: string
  ready?: Selector[]
  /** Steps that open the overlay or place focus before walking. */
  steps?: Step[]
  /** Tab presses to record. */
  presses: number
  key?: string
}

export interface StateManifest {
  version: 1
  workspace: string
  /** Start time of the frozen-start clock (ISO 8601). */
  clock: string
  seed: number
  viewports: Record<ViewportName, {width: number; height: number}>
  documents: Record<string, {type: string; id: string; notes?: string}>
  /** CSS selectors for live, shared-project UI (presence) that the masked diff ignores. */
  volatile?: string[]
  surfaces: SurfaceDefinition[]
  keyboardWalks: KeyboardWalkDefinition[]
}

/** One screenshot to take: a state in one scheme at one viewport. */
export interface ShotJob {
  id: string
  surface: SurfaceDefinition
  state: StateDefinition
  scheme: Scheme
  viewport: ViewportName
}
