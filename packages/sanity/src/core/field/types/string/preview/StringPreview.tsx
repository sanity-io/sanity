import * as stylex from '@stylexjs/stylex'

import {Box} from '../../../../../kit'
import {type FieldPreviewComponent} from '../../../preview/types'

const styles = stylex.create({
  stringWrapper: {
    wordBreak: 'break-all',
    whiteSpace: 'pre-wrap',
  },
})

export const StringPreview: FieldPreviewComponent<string> = (props) => {
  const {value} = props

  return (
    <Box className={stylex.props(styles.stringWrapper).className} paddingX={2} paddingY={1}>
      {value}
    </Box>
  )
}
