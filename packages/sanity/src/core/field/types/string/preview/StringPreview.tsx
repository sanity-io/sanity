import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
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

export const StringPreview: FieldPreviewComponent<string> = (props) => {
  const {value} = props

  return <div {...stylex.props(styles.root)}>{value}</div>
}
