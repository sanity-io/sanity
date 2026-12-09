// Every project's rows in one list. Add a project's rows here when its workspace is added.
// Pure data, read by the picker and by scripts/check.mts.

import {changeLegibilityRows} from '../../projects/change-legibility/rows'
import {fieldLevelRows} from '../../projects/field-level/rows'
import {localizationRows} from '../../projects/localization/rows'
import {personalizationRows} from '../../projects/personalization/rows'
import {shellNavRows} from '../../projects/shell-nav/rows'
import {type OptionDef, PROJECT_ORDER, type RowDef} from './define'

export const ROWS: RowDef[] = [
  ...personalizationRows,
  ...localizationRows,
  ...fieldLevelRows,
  ...changeLegibilityRows,
  ...shellNavRows,
].sort(
  (a, b) =>
    PROJECT_ORDER.indexOf(a.project) - PROJECT_ORDER.indexOf(b.project) ||
    a.row.localeCompare(b.row, 'en', {numeric: true}),
)

export function allOptions(rows: RowDef[] = ROWS): OptionDef[] {
  return rows.flatMap((row) => row.options)
}

/** The registry as JSON, for agents and for the lock in scripts/check.mts. */
export function registryJson(rows: RowDef[] = ROWS) {
  return rows.map((row) => ({
    row: row.row,
    project: row.project,
    track: row.track,
    title: row.title,
    surfaces: row.surfaces,
    options: row.options.map((o) => ({
      letter: o.letter,
      title: o.title,
      status: o.status,
      seams: o.seams,
      links: o.links,
    })),
  }))
}
