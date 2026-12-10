// What this build stands on, read from baseline.json: the open PRs merged on top of main (the
// picker's Baseline), and the seams the studio's own options need. An option whose seams are not
// all in the build shows "Needs seam" in the picker instead of switching.

import baselineFile from '../baseline.json'
import {type OptionDef} from './options/define'

export type SeamStatus = 'needs PR' | 'local branch' | 'draft PR' | 'merged'

export interface Seam {
  id: string
  title: string
  slot: string
  status: SeamStatus
  pr: string | null
  /** For `local branch`: the branch off origin/main the seam is built on, before its PR. */
  head?: string
  files: string[]
}

export interface BaselinePr {
  number: number
  head: string
  why: string
  status: 'open' | 'merged'
}

/** The open PRs merged on top of main, in merge order. */
export const BASELINE_PRS: BaselinePr[] = (baselineFile.prs as BaselinePr[]).filter(
  (pr) => pr.status === 'open',
)

export const SEAMS: Seam[] = baselineFile.seams as Seam[]

/** The studio this build stands on, when it is not plain main: its rows' Today is what it ships. */
export const BASE = (
  baselineFile as {base?: {name: string; branch: string; head: string; why: string}}
).base
/** What the picker calls every row's Today setup: the base's name, else Baseline. */
export const BASE_TITLE = BASE?.name ?? 'Baseline'

const byId = new Map(SEAMS.map((seam) => [seam.id, seam]))

export function getSeam(id: string): Seam | undefined {
  return byId.get(id)
}

/** In this build: merged on main, a draft PR that scripts/update.mts merged in, or a local seam branch merged in by hand. */
export function seamInBuild(id: string): boolean {
  const seam = byId.get(id)
  return seam?.status === 'merged' || seam?.status === 'draft PR' || seam?.status === 'local branch'
}

/** The seams an option still waits for. Empty means it runs. */
export function missingSeams(option: OptionDef): Seam[] {
  return option.seams
    .filter((id) => !seamInBuild(id))
    .map(
      (id) =>
        byId.get(id) ?? {
          id,
          title: id,
          slot: 'Not in baseline.json',
          status: 'needs PR',
          pr: null,
          files: [],
        },
    )
}
