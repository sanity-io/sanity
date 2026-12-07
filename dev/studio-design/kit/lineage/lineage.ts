// Rule 7, nothing is deleted: options that lost a round stay in the registry with status
// `lineage` and a note. This groups them by round, newest round first, for the lineage view.

import {type OptionDef, type RowDef} from '../options/define'

export interface LineageRound {
  round: string
  date: string
  options: OptionDef[]
}

export function lineageByRound(rows: RowDef[]): LineageRound[] {
  const rounds = new Map<string, LineageRound>()
  for (const option of rows.flatMap((r) => r.options)) {
    if (option.status !== 'lineage' || !option.lineage) continue
    const key = `${option.lineage.date} ${option.lineage.round}`
    const round = rounds.get(key) ?? {
      round: option.lineage.round,
      date: option.lineage.date,
      options: [],
    }
    round.options.push(option)
    rounds.set(key, round)
  }
  return [...rounds.values()].sort((a, b) => b.date.localeCompare(a.date))
}
