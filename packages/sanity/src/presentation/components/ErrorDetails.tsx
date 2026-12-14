import {Code} from '@astryxdesign/core/Code'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {StudioCard} from '../../core/astryx'
import {TextWithTone} from '../../core/components/textWithTone/TextWithTone'

const styles = stylex.create({
  eyebrow: {
    textTransform: 'uppercase',
  },
  code: {
    display: 'block',
    whiteSpace: 'pre-wrap',
  },
})

/**
 * A critical card with a small label above a code-formatted message, for the runtime details that
 * the Presentation error cards show in dev mode.
 */
export function ErrorDetails(props: {label: string; children: ReactNode}): React.JSX.Element {
  const {label, children} = props

  return (
    <StudioCard overflow="auto" padding={3} radius={2} tone="critical">
      <VStack gap={3}>
        <div {...stylex.props(styles.eyebrow)}>
          <TextWithTone tone="critical" muted size={0}>
            {label}
          </TextWithTone>
        </div>
        <Code color="inherit" xstyle={styles.code}>
          {children}
        </Code>
      </VStack>
    </StudioCard>
  )
}
