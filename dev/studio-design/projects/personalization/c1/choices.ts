// C1 Perspective bar, read the way the old studio's code reads it. Today is the old studio's B.

import {useChoice} from '../../../kit/options/store'
import {personalizationRows} from '../rows'

const C1 = personalizationRows.find((row) => row.row === 'DS-C1')!

export type C1Mode = 'today' | 'a' | 'd' | 'e'

export function useC1(): C1Mode {
  const choice = useChoice(C1)
  return choice === 'A' ? 'a' : choice === 'D' ? 'd' : choice === 'E' ? 'e' : 'today'
}
