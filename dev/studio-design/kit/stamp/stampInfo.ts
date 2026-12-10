// The build stamp's facts. sanity.cli.ts works them out from git when the build starts and hands
// them in as __STUDIO_DESIGN_STAMP__; nothing here is guessed in the browser.

export interface StampInfo {
  /** The main commit this build stands on (merge base with origin/main), short. */
  mainCommit: string
  /** That commit's date, ISO. The stamp turns red when it is older than 14 days. */
  mainDate: string
  /** The branch head. */
  head: string
  branch: string
  builtAt: string
  /** The string scripts/deploy.mts searches the build for, to prove the build is this commit. */
  proof: string
  /** Changes in the working tree when the build started. */
  dirty: boolean
  /** When scripts/deploy.mts built this for a deploy. Null for a local build. */
  deployedAt: string | null
  /** The baseline PRs whose head is merged into this build, checked with git, in list order. */
  prs: number[]
  /** baseline.json's base (Open Beta Next) head, when it is merged into this build. */
  base?: {name: string; head: string}
}

declare const __STUDIO_DESIGN_STAMP__: StampInfo | undefined

export const STAMP: StampInfo =
  typeof __STUDIO_DESIGN_STAMP__ === 'undefined'
    ? {
        mainCommit: 'unknown',
        mainDate: new Date(0).toISOString(),
        head: 'unknown',
        branch: 'unknown',
        builtAt: new Date().toISOString(),
        proof: 'studio-design-proof-unknown',
        dirty: false,
        deployedAt: null,
        prs: [],
      }
    : __STUDIO_DESIGN_STAMP__

export const STALE_AFTER_DAYS = 14

export function ageInDays(iso: string, now = Date.now()): number {
  return Math.floor((now - Date.parse(iso)) / 86_400_000)
}
