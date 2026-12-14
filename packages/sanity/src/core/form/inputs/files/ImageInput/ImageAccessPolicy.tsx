import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {AccessPolicyBadge} from '../common/AccessPolicyBadge'
import {type AssetAccessPolicy} from '../types'

const styles = stylex.create({
  wrapper: {
    left: 0,
    padding: primitives['--sanity-space-2'],
    position: 'absolute',
    top: 0,
  },
})

export function ImageAccessPolicy(props: {accessPolicy: AssetAccessPolicy}) {
  const {accessPolicy} = props

  if (accessPolicy === 'private') {
    return (
      <div {...stylex.props(styles.wrapper)}>
        <AccessPolicyBadge />
      </div>
    )
  }
  return null
}
