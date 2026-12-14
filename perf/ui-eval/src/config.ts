import path from 'node:path'
import {fileURLToPath} from 'node:url'

export const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const REPO_ROOT = path.resolve(PACKAGE_ROOT, '../..')

/** The Project store folder every arm and checkpoint writes under, unless `UI_EVAL_OUT` is set. */
export const DEFAULT_STORE_ROOT =
  '/cursor/stores/bc-3d73d3f8-72e1-4be6-b96f-5f4ca72901dc/internal/ui-eval'

export const DEFAULT_STUDIO_URL = 'http://localhost:3333'

export const DEFAULT_THEME_TOKENS = path.join(
  REPO_ROOT,
  'packages/@repo/eval-sanity-theme/generated/resolved.json',
)

export const DEFAULT_MANIFEST = path.join(PACKAGE_ROOT, 'manifest/states.json')

/** Shared with the other eval workers: every heavy command takes this lock first. */
export const HEAVY_LOCK = '/tmp/ui-eval-heavy.lock'

export const CHECKPOINTS = ['B', 'C', 'final', 'base'] as const
export type Checkpoint = (typeof CHECKPOINTS)[number]

export const PHASES = ['B', 'C', 'D'] as const
export type Phase = (typeof PHASES)[number]

/** Which phases' surfaces are in scope at a checkpoint. The baseline covers all of them. */
export function phasesFor(checkpoint: Checkpoint): Phase[] {
  switch (checkpoint) {
    case 'B':
      return ['B']
    case 'C':
      return ['B', 'C']
    case 'final':
    case 'base':
      return ['B', 'C', 'D']
    default: {
      const unreachable: never = checkpoint
      throw new Error(`unknown checkpoint ${String(unreachable)}`)
    }
  }
}

export function defaultOutDir(arm: string, checkpoint: Checkpoint): string {
  return process.env.UI_EVAL_OUT ?? path.join(DEFAULT_STORE_ROOT, arm, checkpoint)
}

/** pnpm runs scripts in the package directory; resolve user paths against where it was invoked. */
export function resolveFromInvocation(target: string): string {
  return path.resolve(process.env.INIT_CWD ?? process.cwd(), target)
}
