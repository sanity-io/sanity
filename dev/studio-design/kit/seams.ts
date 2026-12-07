// The seams this build knows about, read from seams.json. An option whose seams are not all in the
// build shows "Needs seam" in the picker instead of switching.

import seamsFile from '../seams.json'
import {type OptionDef} from './options/define'

export type SeamStatus = 'needs PR' | 'draft PR' | 'merged'

export interface Seam {
  id: string
  title: string
  slot: string
  status: SeamStatus
  pr: string | null
  files: string[]
}

export const SEAMS: Seam[] = seamsFile.seams as Seam[]

const byId = new Map(SEAMS.map((seam) => [seam.id, seam]))

export function getSeam(id: string): Seam | undefined {
  return byId.get(id)
}

/** In this build: merged on main, or a draft PR that scripts/update.mts merged into the branch. */
export function seamInBuild(id: string): boolean {
  const seam = byId.get(id)
  return seam?.status === 'merged' || seam?.status === 'draft PR'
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
          slot: 'Not in seams.json',
          status: 'needs PR',
          pr: null,
          files: [],
        },
    )
}
