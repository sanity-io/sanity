// The Studio's own button, tooltip and popover wrappers are not public. These stand in for them
// with @sanity/ui, with the defaults the wrappers set (portalled, small text in tooltips).

import {Box, Button as UIButton, Text} from '@sanity/ui'
import {MenuButton as UIMenuButton} from '@sanity/ui/menu'
import {Tooltip as UITooltip, type TooltipProps} from '@sanity/ui/tooltip'
import {type ComponentProps, type ReactElement, type ReactNode} from 'react'

export {MenuItem} from '@sanity/ui/menu'
export {Popover} from '@sanity/ui/popover'

/** The wrapper's `tooltipProps` is dropped: the vendored code passes `null` or nothing. */
export function Button(props: ComponentProps<typeof UIButton> & {tooltipProps?: unknown}) {
  const {tooltipProps: _drop, ...rest} = props
  return <UIButton {...rest} />
}

export function Tooltip(
  props: Omit<TooltipProps, 'content' | 'children'> & {content?: ReactNode; children: ReactElement},
) {
  const {content, ...rest} = props
  const body =
    typeof content === 'string' ? (
      <Box padding={2}>
        <Text size={1}>{content}</Text>
      </Box>
    ) : (
      content
    )
  return <UITooltip portal {...rest} content={body} />
}

export function MenuButton(props: ComponentProps<typeof UIMenuButton>) {
  return <UIMenuButton {...props} popover={{portal: true, ...props.popover}} />
}
