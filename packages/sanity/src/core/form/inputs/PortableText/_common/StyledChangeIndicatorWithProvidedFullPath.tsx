import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../../../kit/sx'
import {ChangeIndicator} from '../../../../changeIndicators/ChangeIndicator'

const styles = stylex.create({
  root: {
    width: 1,
    height: {'default': '100%', ':is(*) > div': '100%'},
  },
})

export function StyledChangeIndicatorWithProvidedFullPath(
  props: ComponentProps<typeof ChangeIndicator>,
) {
  const {className, style, ...rest} = props
  return <ChangeIndicator {...rest} {...sx([styles.root], className, style)} />
}
