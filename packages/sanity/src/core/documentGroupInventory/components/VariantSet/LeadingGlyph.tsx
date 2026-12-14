import * as stylex from '@stylexjs/stylex'

import {type StateTone} from '../../../../ui-components/_shared/tones'
import {StatusMark} from '../../../../ui-components/statusMark/StatusMark'
import {type StatusMarkName} from '../../../../ui-components/statusMark/statusMarkGeometry'
import {mergeStyleXProps} from '../../../form/components/mergeStyleXProps'
import {rowStyles} from './rowStyles'

/**
 * A cell of the shared leading column: a group's status mark (the Published disc, the Draft ring,
 * a release's bolt or clock) or a row's variant diamond, at the row mark size, so every mark down
 * the panel reads as one size. A Default row has no mark: the cell stays empty.
 *
 * @internal
 */
export function LeadingGlyph({
  className,
  kind,
  mark,
  tone,
  selected,
  'data-testid': testId,
}: {
  'className': string
  /** A group's mark, or a row's. */
  'kind': 'set' | 'row'
  'mark'?: StatusMarkName
  'tone'?: StateTone
  /** Whether the cell is on the open version's strong selected background. */
  'selected'?: boolean
  'data-testid'?: string
}) {
  return (
    <span
      {...mergeStyleXProps(stylex.props(kind === 'set' ? rowStyles.setIcon : rowStyles.mark), {
        className,
      })}
      data-testid={testId}
    >
      {mark && <StatusMark mark={mark} size="row" tone={tone} selected={selected} />}
    </span>
  )
}
