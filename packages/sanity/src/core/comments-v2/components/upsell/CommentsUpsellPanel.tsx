import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {UpsellPanel} from '../../../studio/upsell/UpsellPanel'
import {useCommentsUpsell} from '../../hooks/useCommentsUpsell'

const styles = stylex.create({
  root: {
    marginInline: 'auto',
    maxWidth: primitives['--sanity-container-1'],
    width: '100%',
  },
  panel: {
    marginBottom: primitives['--sanity-space-6'],
  },
})

/** The upsell panel at the top of the comments inspector in upsell mode */
export function CommentsUpsellPanel() {
  const upsell = useCommentsUpsell()

  return (
    <div {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.panel)}>
        <UpsellPanel upsell={upsell} />
      </div>
    </div>
  )
}
