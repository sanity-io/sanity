// The Shell and Nav rows, read the way the old studio's code reads them ('a' is Today).

import {useChoice} from '../../kit/options/store'
import {shellNavRows} from './rows'

const DOC_TABS = shellNavRows.find((row) => row.row === 'DS-DT')!
const NAV_LAYOUT = shellNavRows.find((row) => row.row === 'DS-NV')!

export function useDocTabsMode(): 'a' | 'b' | 'c' {
  const choice = useChoice(DOC_TABS)
  return choice === 'B' ? 'b' : choice === 'C' ? 'c' : 'a'
}

export function useNavLayout(): 'a' | 'b' {
  return useChoice(NAV_LAYOUT) === 'B' ? 'b' : 'a'
}
