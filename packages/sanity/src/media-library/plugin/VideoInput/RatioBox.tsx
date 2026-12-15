import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Card} from '../../../ui-kit'
import {portrait, ratioBox} from './RatioBox.css'

export function RatioBox(props: ComponentProps<typeof Card> & {$isPortrait?: boolean}) {
  const {$isPortrait, className, ...rest} = props
  return <Card {...rest} className={clsx(ratioBox, $isPortrait && portrait, className)} />
}
