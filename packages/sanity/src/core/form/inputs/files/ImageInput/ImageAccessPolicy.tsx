import * as stylex from '@stylexjs/stylex'

import {Inline} from '../../../../../kit'
import {AccessPolicyBadge} from '../common/AccessPolicyBadge'
import {type AssetAccessPolicy} from '../types'

const styles = stylex.create({
  wrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
})

export function ImageAccessPolicy(props: {accessPolicy: AssetAccessPolicy}) {
  const {accessPolicy} = props

  if (accessPolicy === 'private') {
    return (
      <Inline xstyle={styles.wrapper} padding={2}>
        <AccessPolicyBadge />
      </Inline>
    )
  }
  return null
}
