import * as stylex from '@stylexjs/stylex'

import {Box} from '../../../../../kit'
import {type FieldPreviewComponent} from '../../../preview/types'

const styles = stylex.create({
  numberWrapper: {
    wordBreak: 'break-all',
  },
})

export const NumberPreview: FieldPreviewComponent<string> = (props) => {
  const {value} = props

  return (
    <Box className={stylex.props(styles.numberWrapper).className} paddingX={2} paddingY={1}>
      {value}
    </Box>
  )
}
