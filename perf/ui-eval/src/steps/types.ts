import {type Checkpoint, type Phase} from '../config'
import {type ShotFilter} from '../manifest/load'
import {type StateManifest} from '../manifest/types'

export const STEPS = [
  'shots',
  'diff',
  'axe',
  'theme',
  'bench',
  'firstload',
  'css',
  'build',
  'traces',
] as const
export type StepName = (typeof STEPS)[number]

export interface RunContext {
  arm: string
  checkpoint: Checkpoint
  phases: Phase[]
  outDir: string
  /** The baseline's output folder for the same checkpoint (diffs, absolute bench comparisons). */
  referenceDir: string | null
  /** A built bench reference `dist` for A/B bench runs. */
  referenceDist: string | null
  studioUrl: string
  manifestPath: string
  manifest: StateManifest
  filter: ShotFilter
  tokensPath: string
  concurrency: number
  /** Capture the corpus a second time and diff it against the first (noise floor). */
  selfDiff: boolean
  benchScenarios: string[] | null
  /** Skip builds a step would otherwise run first (use the existing output). */
  noBuild: boolean
  /** Print build and bench commands instead of running them. */
  dryRun: boolean
}

export interface StepResult {
  status: 'ok' | 'failed' | 'error' | 'skipped'
  durationMs: number
  /** Short machine-readable facts, copied into summary.json. */
  summary: Record<string, unknown>
  /** One-line findings for summary.md. */
  notes: string[]
}

export type Step = (context: RunContext) => Promise<Omit<StepResult, 'durationMs'>>
