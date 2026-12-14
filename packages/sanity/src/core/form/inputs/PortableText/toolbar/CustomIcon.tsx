import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {sx} from '../../../../../kit/sx'

const styles = stylex.create({
  customIconDiv: {
    width: '1em',
    height: '1em',
    borderRadius: 'inherit',
    backgroundOrigin: 'content-box',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundSize: 'cover',
    transform: 'scale(0.7)',
  },
})

interface Props {
  icon: string
  active: boolean
}

export function CustomIcon(props: Props) {
  const {icon, active} = props

  const inlineStyle = useMemo(
    () => ({
      backgroundImage: `url(${icon})`,
      filter: active ? 'invert(100%)' : 'invert(0%)',
    }),
    [active, icon],
  )

  return <div {...sx(styles.customIconDiv, undefined, inlineStyle)} />
}
