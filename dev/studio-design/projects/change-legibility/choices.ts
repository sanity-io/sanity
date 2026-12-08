// The two field mark rows, read the way the old studio's code reads them: 'a' is Today (the field
// marks main ships, #15909), 'b' and 'c' the old studio's options.

import {useChoice} from '../../kit/options/store'
import {personalizationRows} from '../personalization/rows'
import {changeLegibilityRows} from './rows'

const FIELD_MARKS = changeLegibilityRows.find((row) => row.row === 'DS-FM')!
const C9 = personalizationRows.find((row) => row.row === 'DS-C9')!

type OldLetter = 'a' | 'b' | 'c'

const toOld = (choice: string): OldLetter => (choice === 'B' ? 'b' : choice === 'C' ? 'c' : 'a')

/** Field marks (E9): a Today, b Complete marks, c Complete marks with a peek. */
export function useFieldMarksOption(): OldLetter {
  return toOld(useChoice(FIELD_MARKS))
}

/** C9 Field marks: a Today, b Block-level portable text, c Block-level and removed items. */
export function useC9Option(): OldLetter {
  return toOld(useChoice(C9))
}
