import {axeStep} from './axe'
import {benchStep} from './bench'
import {buildStep} from './build'
import {cssStep} from './css'
import {diffStep} from './diff'
import {firstloadStep} from './firstload'
import {shotsStep} from './shots'
import {themeStep} from './theme'
import {tracesStep} from './traces'
import {type Step, type StepName} from './types'

export const STEP_IMPLEMENTATIONS: Record<StepName, Step> = {
  shots: shotsStep,
  diff: diffStep,
  axe: axeStep,
  theme: themeStep,
  bench: benchStep,
  firstload: firstloadStep,
  css: cssStep,
  build: buildStep,
  traces: tracesStep,
}
