import {type BadgeTone, sx, type StyleXArg} from '../../../../kit'
import {StatusMark} from '../../../../ui-components/statusMark/StatusMark'
import {type StatusMarkName} from '../../../../ui-components/statusMark/statusMarkGeometry'

/**
 * A cell of the shared leading column: a group's status mark (the Published disc, the Draft ring,
 * a release's bolt or clock) or a row's variant diamond, at the row mark size, so every mark down
 * the panel reads as one size. A Default row has no mark: the cell stays empty.
 *
 * @internal
 */
export function LeadingGlyph({
  className,
  xstyle,
  mark,
  tone,
  selected,
  'data-testid': testId,
}: {
  'className'?: string
  /** StyleX styles for the cell, as the column it sits in. */
  'xstyle'?: StyleXArg
  'mark'?: StatusMarkName
  'tone'?: BadgeTone
  /** Whether the cell is on the open version's strong selected background. */
  'selected'?: boolean
  'data-testid'?: string
}) {
  return (
    <span data-testid={testId} {...sx(xstyle, className)}>
      {mark && <StatusMark mark={mark} size="row" tone={tone} selected={selected} />}
    </span>
  )
}
