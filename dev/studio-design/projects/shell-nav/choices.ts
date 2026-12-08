// The Shell and Nav rows, read the way the old studio's code reads them ('a' is Today).

import {useChoice} from '../../kit/options/store'
import {shellNavRows} from './rows'

const DOC_TABS = shellNavRows.find((row) => row.row === 'DS-DT')!
const NAV_LAYOUT = shellNavRows.find((row) => row.row === 'DS-NV')!
const ROW_WIDTH = shellNavRows.find((row) => row.row === 'DS-RW')!

export function useDocTabsMode(): 'a' | 'b' | 'c' {
  const choice = useChoice(DOC_TABS)
  return choice === 'B' ? 'b' : choice === 'C' ? 'c' : 'a'
}

export function useNavLayout(): 'a' | 'b' | 'c' {
  const choice = useChoice(NAV_LAYOUT)
  return choice === 'B' ? 'b' : choice === 'C' ? 'c' : 'a'
}

/** The address row's content width in px; undefined is edge to edge. */
export function useRowMaxWidth(): number | undefined {
  const choice = useChoice(ROW_WIDTH)
  return choice === 'B' ? 1200 : choice === 'C' ? 880 : undefined
}
