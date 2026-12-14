import {type Slug} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'

import {Box} from '../../../../../kit'
import {type FieldPreviewComponent} from '../../../preview/types'

const styles = stylex.create({
  slugWrapper: {
    wordBreak: 'break-all',
    whiteSpace: 'pre-wrap',
  },
})

export const SlugPreview: FieldPreviewComponent<Slug> = (props) => {
  const {value} = props

  return (
    <Box className={stylex.props(styles.slugWrapper).className} paddingX={2} paddingY={1}>
      {value.current}
    </Box>
  )
}
