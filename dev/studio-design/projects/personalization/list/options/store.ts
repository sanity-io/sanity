// The old studio's option store, answered by this studio's registry. The vendored code below asks
// `useOption('c3')` and gets the old letter: the row's Today maps to the old option Today is.

import {type RowDef} from '../../../../kit/options/define'
import {getChoice, useChoice} from '../../../../kit/options/store'
import {changeLegibilityRows} from '../../../change-legibility/rows'
import {localizationRows} from '../../../localization/rows'
import {personalizationRows} from '../../rows'

/** Never returned here: Today is mapped to the old option it is. Kept for the vendored code's checks. */
export const STOCK_OPTION = 'stock'

const rowOf = (rows: RowDef[], id: string) => rows.find((r) => r.row === id)!

/** Old component id: its row here, and the old letter Today is. */
const MAP: Record<string, {row: RowDef; today: string}> = {
  c3: {row: rowOf(personalizationRows, 'DS-C3'), today: 'g'},
  markSelected: {row: rowOf(personalizationRows, 'DS-MS'), today: 'a'},
  c15: {row: localizationRows[0], today: 'c'},
  listMark: {row: rowOf(changeLegibilityRows, 'DS-LM'), today: 'a'},
  listFlyout: {row: rowOf(changeLegibilityRows, 'DS-LF'), today: 'a'},
  reviewPass: {row: rowOf(changeLegibilityRows, 'DS-RP'), today: 'a'},
  reviewSet: {row: rowOf(changeLegibilityRows, 'DS-RS'), today: 'a'},
}

const toOld = (id: string, choice: string) =>
  choice === 'baseline' ? MAP[id].today : choice.toLowerCase()

export function useOption(id: keyof typeof MAP): string {
  const entry = MAP[id]
  // Hooks run in the same order every render: the row is fixed per id.
  const choice = useChoice(entry?.row ?? MAP.c3.row)
  return entry ? toOld(id, choice) : 'a'
}

export function getOption(id: string): string {
  const entry = MAP[id]
  return entry ? toOld(id, getChoice(entry.row)) : 'a'
}

/** The old Look panel's settings, fixed at what the old studio defaulted to. */
export function useOptionState() {
  return {
    stage: 'open-beta' as const,
    dimensionLimit: null as number | null,
    listWhenPerspective: 'grouped' as 'grouped' | 'sorted',
  }
}
