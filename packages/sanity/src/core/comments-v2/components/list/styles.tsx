import {clsx} from 'clsx'

import {Card, type CardProps} from '../../../../ui-kit'
import {threadCard} from './styles.css'

export function ThreadCard(props: CardProps) {
  const {className, ...rest} = props
  return (
    <Card
      padding={3}
      radius={3}
      sizing="border"
      {...rest}
      className={clsx(threadCard, className)}
    />
  )
}
