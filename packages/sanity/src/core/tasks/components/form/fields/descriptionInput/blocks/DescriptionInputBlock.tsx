import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {TextWithTone} from '../../../../../../components/textWithTone/TextWithTone'

const styles = stylex.create({
  normalText: {
    wordBreak: 'break-word',
  },
})

interface NormalBlockProps {
  children: ReactNode
}

export function DescriptionInputBlock(props: NormalBlockProps) {
  const {children} = props

  return (
    <VStack paddingBlockEnd={3} paddingBlockStart={2}>
      <div {...stylex.props(styles.normalText)}>
        <TextWithTone tone="neutral" size={1}>
          {children}
        </TextWithTone>
      </div>
    </VStack>
  )
}
