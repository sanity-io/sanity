import {Box} from '@sanity/ui'

import {type CardTone} from '../../../ui-components/tones/tones'
import {Pane} from '../../components/pane/Pane'
import {PaneContent} from '../../components/pane/PaneContent'
import {PaneHeader} from '../../components/pane/PaneHeader'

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
  tone?: CardTone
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
        <Box paddingX={4} paddingY={5}>
          {children}
        </Box>
      </PaneContent>
    </Pane>
  )
}
