import {type HTMLProps, type RefAttributes, useMemo} from 'react'
import {useStateLink} from 'sanity/router'

import {Button, type ButtonProps} from '../../../../../ui-components/button/Button'
import {useInactiveToolState} from '../../../mountedTools/useInactiveToolState'

type ToolButtonProps = Pick<ButtonProps, 'justify' | 'mode' | 'selected' | 'size'> &
  Omit<
    HTMLProps<HTMLButtonElement>,
    'as' | 'href' | 'name' | 'ref' | 'size' | 'title' | 'type' | 'width'
  > &
  RefAttributes<HTMLButtonElement> & {
    name: string
    text: string
  }

/**
 * A tool's link, drawn as a button. A button renders as a link when it has an `href`, so the
 * state link's `href` and `onClick` go on the button itself.
 */
export function ToolButton(props: ToolButtonProps) {
  const {name, onClick: onClickProp, disabled, ...rest} = props
  // A tool kept mounted while inactive (`reactActivityMode`) links back to the
  // state it was last at, so returning to it restores its URL rather than its start page.
  const inactiveToolState = useInactiveToolState(name)
  const state = useMemo(
    () =>
      inactiveToolState ?? {
        tool: name,
        // make sure to clear tool state when navigating to another tool
        [name]: undefined,
      },
    [inactiveToolState, name],
  )
  const {href, onClick} = useStateLink({onClick: onClickProp, state})

  // A disabled button, such as the copy a collapsing tool list measures, is not a link
  return disabled ? (
    <Button {...rest} disabled onClick={onClickProp} />
  ) : (
    <Button {...rest} href={href} onClick={onClick} />
  )
}
