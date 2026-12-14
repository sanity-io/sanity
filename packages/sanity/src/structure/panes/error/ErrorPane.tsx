import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {type StudioCardTone} from '../../../core/astryx'
import {Pane} from '../../components/pane/Pane'
import {PaneContent} from '../../components/pane/PaneContent'
import {PaneHeader} from '../../components/pane/PaneHeader'

const styles = stylex.create({
  content: {
    paddingBlock: primitives['--sanity-space-5'],
    paddingInline: primitives['--sanity-space-4'],
  },
})

/**
 * @internal
 */
export function ErrorPane(props: {
  children?: React.ReactNode
  currentMinWidth?: number
  flex?: number
  minWidth?: number
  paneKey: string
  title?: React.ReactNode
  tone?: StudioCardTone
}) {
  const {
    children,
    currentMinWidth,
    flex,
    minWidth,
    paneKey,
    title = 'Error',
    tone = 'critical',
  } = props

  return (
    <Pane
      currentMinWidth={currentMinWidth}
      flex={flex}
      id={paneKey}
      minWidth={minWidth}
      tone={tone}
    >
      <PaneHeader title={title} />
      <PaneContent overflow="auto">
        <div {...stylex.props(styles.content)}>{children}</div>
      </PaneContent>
    </Pane>
  )
}
