import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {type LogoProps} from '../../../config/studio/types'

const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    padding: primitives['--sanity-space-3'],
  },
})

/**
 * @hidden
 * @beta
 */
export function StudioLogo(props: LogoProps) {
  const {title} = props

  return (
    <div data-testid="studio-logo" {...stylex.props(styles.root)}>
      <Text as="div" hasCapsize weight="medium">
        {title}
      </Text>
    </div>
  )
}
