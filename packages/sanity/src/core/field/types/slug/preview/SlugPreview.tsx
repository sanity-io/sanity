import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Slug} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'

import {type FieldPreviewComponent} from '../../../preview/types'

const styles = stylex.create({
  root: {
    paddingBlock: primitives['--sanity-space-1'],
    paddingInline: primitives['--sanity-space-2'],
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all',
  },
})

export const SlugPreview: FieldPreviewComponent<Slug> = (props) => {
  const {value} = props

  return <div {...stylex.props(styles.root)}>{value.current}</div>
}
