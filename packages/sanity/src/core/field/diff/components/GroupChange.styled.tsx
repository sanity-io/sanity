import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {groupChangeContainer} from './GroupChange.css'

export {ChangeListWrapper} from './ChangeList.styled'

export function GroupChangeContainer(props: ComponentProps<'div'>) {
  const {className, ...rest} = props

  return <div {...rest} className={clsx(groupChangeContainer, className)} />
}
