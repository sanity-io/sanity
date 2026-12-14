import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {StudioCard} from '../../../astryx'

const layout = stylex.create({
  padding4: {padding: 4},
  text: {padding: 8},
  textWithAvatar: {paddingLeft: 4},
})

export function StatusItem(props: {avatar?: ReactNode; text: ReactNode; testId?: string}) {
  const {avatar, text, testId} = props

  return (
    <StudioCard data-testid={testId}>
      <HStack>
        {avatar && (
          <div {...stylex.props(layout.padding4)}>
            <div style={{margin: -1}}>{avatar}</div>
          </div>
        )}
        <div {...stylex.props(layout.text, avatar ? layout.textWithAvatar : null)}>
          <Text as="div" hasCapsize type="supporting" color="secondary">
            {text}
          </Text>
        </div>
      </HStack>
    </StudioCard>
  )
}
