import {type HTMLProps, type RefAttributes} from 'react'

import {Tab as KitTab, type TabProps as KitTabProps} from '../../kit'

/**
 * @internal
 *
 * Padding and font sizes are fixed in Studio UI <Tab> components.
 */
export type TabProps = Pick<
  KitTabProps,
  | 'aria-controls'
  | 'focused'
  | 'icon'
  | 'iconRight'
  | 'id'
  | 'label'
  | 'selected'
  | 'tone'
  | 'xstyle'
>

/**
 * Customized Studio kit <Tab> with limited layout options.
 *
 * @internal
 */
export function Tab({
  ref,
  tone = 'default',
  ...props
}: TabProps &
  Omit<HTMLProps<HTMLButtonElement>, 'as' | 'size'> &
  RefAttributes<HTMLButtonElement>) {
  return <KitTab {...(props as KitTabProps)} muted padding={2} ref={ref} tone={tone} />
}
