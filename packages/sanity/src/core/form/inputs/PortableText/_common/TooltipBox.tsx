import {Box} from '@sanity/ui'
import {type ReactNode} from 'react'

/** Keeps the validation and marker details in a tooltip from stretching it. */
export function TooltipBox(props: {children: ReactNode}): React.JSX.Element {
  return <Box maxWidth="250px">{props.children}</Box>
}
