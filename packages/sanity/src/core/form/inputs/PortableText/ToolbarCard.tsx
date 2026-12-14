import {Box} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {toneClassName} from '../../../../ui-components/tones/tones'
import {toolbarCard} from './Editor.css'

/** The raised surface the editor's toolbar sits on. */
export function ToolbarCard(props: ComponentProps<typeof Box>) {
  const {className, ...rest} = props
  return <Box {...rest} className={clsx(toneClassName(), toolbarCard, className)} shadow={1} />
}
